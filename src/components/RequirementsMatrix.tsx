import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Quote,
  ShieldCheck,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { MandatoryRequirement, RequirementStatus } from '../types/career';

interface RequirementsMatrixProps {
  requirements: MandatoryRequirement[];
}

export const RequirementsMatrix: React.FC<RequirementsMatrixProps> = ({ requirements }) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | RequirementStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const getStatusConfig = (status: RequirementStatus) => {
    switch (status) {
      case 'PASS':
        return {
          label: 'PASS',
          badgeClass: 'bg-emerald-950/80 text-emerald-400 border-emerald-700/80',
          cardBorder: 'border-emerald-900/40 hover:border-emerald-700/80',
          icon: CheckCircle2,
          description: 'Candidate provides verifiable, explicit evidence meeting criteria',
        };
      case 'CONDITIONAL':
        return {
          label: 'CONDITIONAL',
          badgeClass: 'bg-amber-950/80 text-amber-400 border-amber-700/80',
          cardBorder: 'border-amber-900/40 hover:border-amber-700/80',
          icon: AlertTriangle,
          description: 'Adjacent experience or partial fulfillment with mild gap',
        };
      case 'BLOCKED':
        return {
          label: 'BLOCKED',
          badgeClass: 'bg-rose-950/80 text-rose-400 border-rose-700/80',
          cardBorder: 'border-rose-900/40 hover:border-rose-700/80',
          icon: XCircle,
          description: 'Critical mandatory requirement unfulfilled or in contradiction',
        };
      case 'MISSING_INFORMATION':
      default:
        return {
          label: 'MISSING INFO',
          badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
          cardBorder: 'border-slate-800 hover:border-slate-700',
          icon: HelpCircle,
          description: 'Resume contains no data to confirm or refute qualification',
        };
    }
  };

  const filteredRequirements = requirements.filter((req) => {
    const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
    const matchesSearch =
      req.requirement.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.analysis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.evidence && req.evidence.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const counts = {
    ALL: requirements.length,
    PASS: requirements.filter((r) => r.status === 'PASS').length,
    CONDITIONAL: requirements.filter((r) => r.status === 'CONDITIONAL').length,
    BLOCKED: requirements.filter((r) => r.status === 'BLOCKED').length,
    MISSING_INFORMATION: requirements.filter((r) => r.status === 'MISSING_INFORMATION').length,
  };

  return (
    <div id="requirements-matrix" className="space-y-5">
      {/* Header and Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white tracking-tight">
                Mandatory Job Requirements Matrix
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Evidence-based qualification validation strictly derived from candidate submission
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search requirements or skills..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-4">
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            Filter Status:
          </span>

          {(['ALL', 'PASS', 'CONDITIONAL', 'BLOCKED', 'MISSING_INFORMATION'] as const).map((status) => {
            const isSelected = statusFilter === status;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`text-xs px-3 py-1.5 rounded-lg font-mono font-medium transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-900/30'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <span>{status.replace('_', ' ')}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-cyan-900 text-cyan-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {counts[status]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-4">
        {filteredRequirements.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
            No requirements match the active filter or search term.
          </div>
        ) : (
          filteredRequirements.map((req, idx) => {
            const config = getStatusConfig(req.status);
            const StatusIcon = config.icon;

            return (
              <div
                key={req.id || idx}
                className={`rounded-2xl border bg-slate-900/90 p-5 shadow-lg transition-all space-y-4 ${config.cardBorder}`}
              >
                {/* Header row: Status badge, category, requirement title */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${config.badgeClass}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {config.label}
                      </span>

                      {req.category && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-950 text-cyan-300 border border-slate-800 font-medium">
                          {req.category}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-white tracking-tight pt-1">
                      {req.requirement}
                    </h4>
                  </div>
                </div>

                {/* Evidence Quote from Resume */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-1">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Quote className="w-3 h-3 text-cyan-400" />
                    <span>Candidate Evidence Base (Direct Resume Excerpt)</span>
                  </div>
                  <p className="text-xs text-slate-300 font-mono italic leading-relaxed pl-3 border-l-2 border-cyan-500/50">
                    "{req.evidence || 'No evidence found in candidate document'}"
                  </p>
                </div>

                {/* Analysis & Mitigation grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Analysis / Rationale */}
                  <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3">
                    <div className="font-semibold text-slate-200 mb-1 text-[11px] uppercase tracking-wider text-slate-400">
                      Gap Analysis & Evaluation
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {req.analysis}
                    </p>
                  </div>

                  {/* Mitigation Strategy */}
                  <div className="bg-cyan-950/20 border border-cyan-900/40 rounded-xl p-3">
                    <div className="font-semibold text-cyan-300 mb-1 text-[11px] uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-cyan-400" />
                      Strategic Mitigation
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {req.mitigation || 'Highlight adjacent architectural accomplishments during live technical interview.'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
