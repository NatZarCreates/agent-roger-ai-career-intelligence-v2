import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  CareerDiscoveryProfile,
  CareerIntelligenceReport,
  CareerPreferences,
  CareerStage,
  UserCareerProfile,
} from '../types/career';

export interface SavedDiscoveryItem {
  id: string;
  headline: string;
  experienceLevel: string;
  selectedFields: string[];
  profileData: CareerDiscoveryProfile;
  createdAt?: unknown;
}

export interface SavedResumeDraftItem {
  id: string;
  title: string;
  sourceType: 'uploaded' | 'improved' | 'built';
  targetRole: string;
  content: string;
  createdAt?: unknown;
}

export interface SavedJobAuditItem {
  id: string;
  jobTitle: string;
  companyName: string;
  totalWeightedScore: number;
  fitTier: CareerIntelligenceReport['fitTier'];
  reportData: CareerIntelligenceReport;
  createdAt?: unknown;
}

export const DEFAULT_PREFERENCES: CareerPreferences = {
  targetSalary: 120000,
  minSalary: 95000,
  currency: 'USD',
  compensationFlexibility: 'moderate',
  workLocationPreference: 'flexible',
  targetLocations: 'United States / Remote',
  careerGoals: ['Career Growth & Impact', 'Skill Expansion'],
  currentLevel: 'Mid-Level',
};

const VALID_STAGES: CareerStage[] = ['early_career', 'mid_level', 'senior_lead', 'executive', 'career_switcher'];
const VALID_FLEX = ['strict', 'moderate', 'highly_flexible', 'equity_leaning'] as const;
const VALID_LOC = ['remote_only', 'hybrid', 'onsite', 'flexible'] as const;

function sanitizeString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback.slice(0, maxLen);
  return val.trim().slice(0, maxLen);
}

function sanitizeStringList(val: unknown, maxItems = 15, maxItemLen = 120): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim().slice(0, maxItemLen))
    .slice(0, maxItems);
}

function sanitizePreferences(prefs: Partial<CareerPreferences> | undefined): CareerPreferences {
  const p = prefs || {};
  const targetSalary = Math.min(10000000, Math.max(0, Number(p.targetSalary) || DEFAULT_PREFERENCES.targetSalary));
  const minSalary = Math.min(10000000, Math.max(0, Number(p.minSalary) || DEFAULT_PREFERENCES.minSalary));
  const currency = sanitizeString(p.currency, 10, 'USD') || 'USD';
  const compensationFlexibility = VALID_FLEX.includes(p.compensationFlexibility as any)
    ? (p.compensationFlexibility as CareerPreferences['compensationFlexibility'])
    : 'moderate';
  const workLocationPreference = VALID_LOC.includes(p.workLocationPreference as any)
    ? (p.workLocationPreference as CareerPreferences['workLocationPreference'])
    : 'flexible';
  const targetLocations = sanitizeString(p.targetLocations, 200, 'United States / Remote');
  const careerGoals = sanitizeStringList(p.careerGoals, 15, 120);
  const currentLevel = sanitizeString(p.currentLevel, 100, 'Mid-Level');

  return {
    targetSalary,
    minSalary,
    currency,
    compensationFlexibility,
    workLocationPreference,
    targetLocations,
    careerGoals,
    currentLevel,
  };
}

function stripUndefinedDeep<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return input;
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  profile: UserCareerProfile | null;
  savedDiscoveries: SavedDiscoveryItem[];
  savedResumes: SavedResumeDraftItem[];
  savedAudits: SavedJobAuditItem[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
  updateCareerProfile: (patch: {
    interestedFields?: string[];
    openToExploring?: boolean;
    careerStage?: CareerStage;
    targetRoleFocus?: string;
    preferences?: CareerPreferences;
    onboardingCompleted?: boolean;
    displayName?: string;
  }) => Promise<void>;
  syncActiveResume: (resumeText: string, filename?: string) => Promise<void>;
  saveDiscoveryToAccount: (discovery: CareerDiscoveryProfile) => Promise<string | null>;
  deleteSavedDiscovery: (id: string) => Promise<void>;
  saveResumeDraftToAccount: (draft: {
    title: string;
    sourceType: 'uploaded' | 'improved' | 'built';
    targetRole?: string;
    content: string;
  }) => Promise<string | null>;
  deleteSavedResumeDraft: (id: string) => Promise<void>;
  saveJobAuditToAccount: (report: CareerIntelligenceReport) => Promise<string | null>;
  deleteSavedJobAudit: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserCareerProfile | null>(null);
  const [savedDiscoveries, setSavedDiscoveries] = useState<SavedDiscoveryItem[]>([]);
  const [savedResumes, setSavedResumes] = useState<SavedResumeDraftItem[]>([]);
  const [savedAudits, setSavedAudits] = useState<SavedJobAuditItem[]>([]);

  // Bootstrap or read /users/{uid} on sign-in
  const ensureUserProfile = useCallback(async (firebaseUser: User) => {
    const userPath = `users/${firebaseUser.uid}`;
    const ref = doc(db, 'users', firebaseUser.uid);

    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const d = snap.data();
        setProfile({
          uid: firebaseUser.uid,
          displayName: sanitizeString(d.displayName, 120, firebaseUser.displayName || 'Job Seeker'),
          email: sanitizeString(d.email, 200, firebaseUser.email || ''),
          photoURL: sanitizeString(d.photoURL, 500, firebaseUser.photoURL || ''),
          interestedFields: sanitizeStringList(d.interestedFields, 15, 120),
          openToExploring: typeof d.openToExploring === 'boolean' ? d.openToExploring : true,
          careerStage: VALID_STAGES.includes(d.careerStage) ? d.careerStage : 'mid_level',
          targetRoleFocus: sanitizeString(d.targetRoleFocus, 160, ''),
          preferences: sanitizePreferences(d.preferences),
          activeResumeText: typeof d.activeResumeText === 'string' ? d.activeResumeText.slice(0, 60000) : '',
          activeResumeFilename: sanitizeString(d.activeResumeFilename, 200, ''),
          onboardingCompleted: Boolean(d.onboardingCompleted),
        });
        return;
      }

      const initialProfile: UserCareerProfile = {
        uid: firebaseUser.uid,
        displayName: sanitizeString(firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Member', 120, 'Member'),
        email: sanitizeString(firebaseUser.email || 'user@example.com', 200, 'user@example.com'),
        photoURL: sanitizeString(firebaseUser.photoURL || '', 500, ''),
        interestedFields: [],
        openToExploring: true,
        careerStage: 'mid_level',
        targetRoleFocus: '',
        preferences: sanitizePreferences(DEFAULT_PREFERENCES),
        activeResumeText: '',
        activeResumeFilename: '',
        onboardingCompleted: false,
      };

      await setDoc(ref, {
        ...initialProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setProfile(initialProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await ensureUserProfile(firebaseUser);
        } catch (err: any) {
          console.error('Profile initialization error:', err);
          setAuthError('Signed in, but could not sync cloud profile yet.');
        }
      } else {
        setProfile(null);
        setSavedDiscoveries([]);
        setSavedResumes([]);
        setSavedAudits([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [ensureUserProfile]);

  // Attach real-time subcollection listeners ONLY when authReady && user && profile exists
  useEffect(() => {
    if (!authReady || !user || !profile) return;

    const uid = user.uid;
    const discPath = `users/${uid}/discoveries`;
    const resPath = `users/${uid}/resumes`;
    const audPath = `users/${uid}/audits`;

    const unsubDisc = onSnapshot(
      query(collection(db, discPath), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(10)),
      (snap) => {
        setSavedDiscoveries(
          snap.docs.map((d) => ({
            id: d.id,
            headline: d.data().headline || 'Career Discovery',
            experienceLevel: d.data().experienceLevel || '',
            selectedFields: Array.isArray(d.data().selectedFields) ? d.data().selectedFields : [],
            profileData: d.data().profileData as CareerDiscoveryProfile,
            createdAt: d.data().createdAt,
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, discPath);
      }
    );

    const unsubRes = onSnapshot(
      query(collection(db, resPath), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(12)),
      (snap) => {
        setSavedResumes(
          snap.docs.map((d) => ({
            id: d.id,
            title: d.data().title || 'Saved Resume',
            sourceType: d.data().sourceType || 'uploaded',
            targetRole: d.data().targetRole || '',
            content: d.data().content || '',
            createdAt: d.data().createdAt,
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, resPath);
      }
    );

    const unsubAud = onSnapshot(
      query(collection(db, audPath), where('ownerId', '==', uid), orderBy('createdAt', 'desc'), limit(12)),
      (snap) => {
        setSavedAudits(
          snap.docs.map((d) => ({
            id: d.id,
            jobTitle: d.data().jobTitle || 'Target Role',
            companyName: d.data().companyName || 'Organization',
            totalWeightedScore: Number(d.data().totalWeightedScore) || 0,
            fitTier: d.data().fitTier || 'COMPETITIVE_MATCH',
            reportData: d.data().reportData as CareerIntelligenceReport,
            createdAt: d.data().createdAt,
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, audPath);
      }
    );

    return () => {
      unsubDisc();
      unsubRes();
      unsubAud();
    };
  }, [authReady, user, profile?.uid]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
        setAuthError(err?.message || 'Sign-in could not be completed. Please try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (err: any) {
      setAuthError(err?.message || 'Could not sign out.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updateCareerProfile = useCallback(
    async (patch: {
      interestedFields?: string[];
      openToExploring?: boolean;
      careerStage?: CareerStage;
      targetRoleFocus?: string;
      preferences?: CareerPreferences;
      onboardingCompleted?: boolean;
      displayName?: string;
    }) => {
      if (!user || !profile) return;
      const userPath = `users/${user.uid}`;
      const next: UserCareerProfile = {
        ...profile,
        displayName: patch.displayName !== undefined ? sanitizeString(patch.displayName, 120, profile.displayName) || profile.displayName : profile.displayName,
        interestedFields: patch.interestedFields !== undefined ? sanitizeStringList(patch.interestedFields, 15, 120) : profile.interestedFields,
        openToExploring: patch.openToExploring !== undefined ? Boolean(patch.openToExploring) : profile.openToExploring,
        careerStage: patch.careerStage && VALID_STAGES.includes(patch.careerStage) ? patch.careerStage : profile.careerStage,
        targetRoleFocus: patch.targetRoleFocus !== undefined ? sanitizeString(patch.targetRoleFocus, 160, '') : profile.targetRoleFocus,
        preferences: patch.preferences !== undefined ? sanitizePreferences(patch.preferences) : profile.preferences,
        onboardingCompleted: patch.onboardingCompleted !== undefined ? Boolean(patch.onboardingCompleted) : profile.onboardingCompleted,
      };

      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: next.displayName,
          photoURL: sanitizeString(next.photoURL || '', 500, ''),
          interestedFields: next.interestedFields,
          openToExploring: next.openToExploring,
          careerStage: next.careerStage,
          targetRoleFocus: next.targetRoleFocus,
          preferences: next.preferences,
          onboardingCompleted: next.onboardingCompleted,
          updatedAt: serverTimestamp(),
        });
        setProfile(next);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    },
    [user, profile]
  );

  const syncActiveResume = useCallback(
    async (resumeText: string, filename = '') => {
      if (!user || !profile) return;
      const userPath = `users/${user.uid}`;
      const safeText = typeof resumeText === 'string' ? resumeText.slice(0, 60000) : '';
      const safeFile = sanitizeString(filename, 200, '');
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          activeResumeText: safeText,
          activeResumeFilename: safeFile,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, activeResumeText: safeText, activeResumeFilename: safeFile } : prev));
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    },
    [user, profile]
  );

  const saveDiscoveryToAccount = useCallback(
    async (discovery: CareerDiscoveryProfile): Promise<string | null> => {
      if (!user) return null;
      const docId = `disc-${Date.now()}`;
      const path = `users/${user.uid}/discoveries/${docId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'discoveries', docId), {
          ownerId: user.uid,
          headline: sanitizeString(discovery.headline, 200, 'Career Discovery Profile') || 'Career Discovery Profile',
          experienceLevel: sanitizeString(discovery.experienceLevel, 80, 'Professional') || 'Professional',
          selectedFields: sanitizeStringList(discovery.selectedFields, 15, 120),
          profileData: stripUndefinedDeep(discovery),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return docId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const deleteSavedDiscovery = useCallback(
    async (id: string) => {
      if (!user) return;
      const path = `users/${user.uid}/discoveries/${id}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'discoveries', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const saveResumeDraftToAccount = useCallback(
    async (draft: {
      title: string;
      sourceType: 'uploaded' | 'improved' | 'built';
      targetRole?: string;
      content: string;
    }): Promise<string | null> => {
      if (!user) return null;
      const safeContent = typeof draft.content === 'string' ? draft.content.trim().slice(0, 60000) : '';
      if (!safeContent) return null;
      const docId = `res-${Date.now()}`;
      const path = `users/${user.uid}/resumes/${docId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'resumes', docId), {
          ownerId: user.uid,
          title: sanitizeString(draft.title, 160, 'Resume Draft') || 'Resume Draft',
          sourceType: draft.sourceType,
          targetRole: sanitizeString(draft.targetRole || '', 160, ''),
          content: safeContent,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return docId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const deleteSavedResumeDraft = useCallback(
    async (id: string) => {
      if (!user) return;
      const path = `users/${user.uid}/resumes/${id}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'resumes', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const saveJobAuditToAccount = useCallback(
    async (report: CareerIntelligenceReport): Promise<string | null> => {
      if (!user) return null;
      const docId = `aud-${Date.now()}`;
      const path = `users/${user.uid}/audits/${docId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'audits', docId), {
          ownerId: user.uid,
          jobTitle: sanitizeString(report.jobTitle, 160, 'Target Role') || 'Target Role',
          companyName: sanitizeString(report.companyName, 160, 'Organization') || 'Organization',
          totalWeightedScore: Math.min(100, Math.max(0, Number(report.totalWeightedScore) || 0)),
          fitTier: report.fitTier,
          reportData: stripUndefinedDeep(report),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return docId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const deleteSavedJobAudit = useCallback(
    async (id: string) => {
      if (!user) return;
      const path = `users/${user.uid}/audits/${id}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'audits', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        authBusy,
        authError,
        profile,
        savedDiscoveries,
        savedResumes,
        savedAudits,
        signInWithGoogle,
        signOutUser,
        clearAuthError: () => setAuthError(null),
        updateCareerProfile,
        syncActiveResume,
        saveDiscoveryToAccount,
        deleteSavedDiscovery,
        saveResumeDraftToAccount,
        deleteSavedResumeDraft,
        saveJobAuditToAccount,
        deleteSavedJobAudit,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
