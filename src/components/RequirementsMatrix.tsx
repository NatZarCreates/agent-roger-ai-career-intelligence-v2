import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Quote,
  Search,
  Filter,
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
          badgeClass: 'bg-emerald-50 text-[#059669] border-emerald-200',
          cardBorder: 'border-slate-200/90 hover:border-emerald-300',
          icon: CheckCircle2,
          description: 'Candidate provides verifiable, explicit evidence meeting criteria',
        };
      case 'CONDITIONAL':
        return {
          label: 'CONDITIONAL',
          badgeClass: 'bg-amber-50 text-[#D97706] border-amber-200',
          cardBorder: 'border-slate-200/90 hover:border-amber-300',
          icon: AlertTriangle,
          description: 'Adjacent experience or partial fulfillment with mild gap',
        };
      case 'BLOCKED':
        return {
          label: 'BLOCKED',
          badgeClass: 'bg-red-50 text-[#DC2626] border-red-200',
          cardBorder: 'border-slate-200/90 hover:border-red-300',
          icon: XCircle,
          description: 'Critical mandatory requirement unfulfilled or in contradiction',
        };
      case 'MISSING_INFORMATION':
      default:
        return {
          label: 'MISSING INFO',
          badgeClass: 'bg-slate-100 text-[#475569] border-slate-200',
          cardBorder: 'border-slate-200/90 hover:border-slate-300',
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
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#155EEF]" />
              <h3 className="text-base font-bold text-[#102A43] tracking-tight">
                Mandatory Job Requirements Matrix
              </h3>
            </div>
            <p className="text-xs text-[#475569] mt-0.5 font-normal">
              Evidence-based qualification validation strictly derived from candidate submission
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#475569]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search requirements or skills..."
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-[#102A43] placeholder:text-slate-400 focus:outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15 font-medium"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-4">
          <span className="text-xs text-[#475569] font-bold flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5 text-[#155EEF]" />
            Filter Status:
          </span>

          {(['ALL', 'PASS', 'CONDITIONAL', 'BLOCKED', 'MISSING_INFORMATION'] as const).map((status) => {
            const isSelected = statusFilter === status;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`text-xs px-3 py-1.5 rounded-lg font-mono font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                  isSelected
                    ? 'bg-[#155EEF] text-white border-[#155EEF] shadow-xs'
                    : 'bg-[#F3F6FB] text-[#475569] border-slate-200 hover:bg-slate-100 hover:text-[#102A43]'
                }`}
              >
                <span>{status.replace('_', ' ')}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  isSelected ? 'bg-[#0B3A82] text-white' : 'bg-slate-200 text-[#102A43]'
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
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center text-[#475569] text-sm shadow-xs">
            No requirements match the active filter or search term.
          </div>
        ) : (
          filteredRequirements.map((req, idx) => {
            const config = getStatusConfig(req.status);
            const StatusIcon = config.icon;

            return (
              <div
                key={req.id || idx}
                className={`rounded-2xl border bg-white p-5 shadow-xs transition-all space-y-4 ${config.cardBorder}`}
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
                        <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#F3F6FB] text-[#102A43] border border-slate-200 font-semibold font-mono">
                          {req.category}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-[#102A43] tracking-tight pt-1">
                      {req.requirement}
                    </h4>
                  </div>
                </div>

                {/* Evidence Quote from Resume */}
                <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-3.5 space-y-1">
                  <div className="text-xs font-bold text-[#475569] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                    <Quote className="w-3.5 h-3.5 text-[#155EEF]" />
                    <span>Candidate Evidence Base (Direct Resume Excerpt)</span>
                  </div>
                  <p className="text-xs text-[#102A43] font-mono italic leading-relaxed pl-3 border-l-4 border-l-[#155EEF]">
                    &quot;{req.evidence || 'No evidence found in candidate document'}&quot;
                  </p>
                </div>

                {/* Analysis & Mitigation grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Analysis / Rationale */}
                  <div className="bg-[#F3F6FB]/70 border border-slate-200 rounded-xl p-3">
                    <div className="font-bold text-[#102A43] mb-1 text-xs uppercase tracking-wider">
                      Gap Analysis & Evaluation
                    </div>
                    <p className="text-[#475569] leading-relaxed">
                      {req.analysis}
                    </p>
                  </div>

                  {/* Mitigation Strategy */}
                  <div className="bg-blue-50/40 border border-blue-200 rounded-xl p-3">
                    <div className="font-bold text-[#1E3A8A] mb-1 text-xs uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#155EEF]" />
                      Strategic Mitigation
                    </div>
                    <p className="text-[#1E3A8A] leading-relaxed">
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
