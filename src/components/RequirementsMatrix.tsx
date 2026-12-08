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
          label: 'MET',
          badgeClass: 'bg-[#E5EFE8] text-[#235342] border-[#C5DDD0]',
          cardBorder: 'border-[#E5E2D9] hover:border-[#C5DDD0]',
          icon: CheckCircle2,
          description: 'Your resume clearly shows this requirement',
        };
      case 'CONDITIONAL':
        return {
          label: 'PARTIAL',
          badgeClass: 'bg-[#FBF5EB] text-[#A66B20] border-[#E9D6B6]',
          cardBorder: 'border-[#E5E2D9] hover:border-[#E9D6B6]',
          icon: AlertTriangle,
          description: 'Related experience with a small gap to highlight',
        };
      case 'BLOCKED':
        return {
          label: 'MISSING',
          badgeClass: 'bg-[#FDF3F3] text-[#B43C3C] border-[#EFCACA]',
          cardBorder: 'border-[#E5E2D9] hover:border-[#EFCACA]',
          icon: XCircle,
          description: 'Required skill or qualification not yet shown',
        };
      case 'MISSING_INFORMATION':
      default:
        return {
          label: 'UNCLEAR',
          badgeClass: 'bg-[#FAF8F4] text-[#52606D] border-[#E5E2D9]',
          cardBorder: 'border-[#E5E2D9] hover:border-[#D2CDC0]',
          icon: HelpCircle,
          description: 'Not mentioned on your resume yet',
        };
    }
  };

  const safeRequirements = Array.isArray(requirements) ? requirements : [];

  const filteredRequirements = safeRequirements.filter((req) => {
    const matchesStatus = statusFilter === 'ALL' || req?.status === statusFilter;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      (req?.requirement || '').toLowerCase().includes(term) ||
      (req?.analysis || '').toLowerCase().includes(term) ||
      Boolean(req?.evidence && req.evidence.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const counts = {
    ALL: safeRequirements.length,
    PASS: safeRequirements.filter((r) => r?.status === 'PASS').length,
    CONDITIONAL: safeRequirements.filter((r) => r?.status === 'CONDITIONAL').length,
    BLOCKED: safeRequirements.filter((r) => r?.status === 'BLOCKED').length,
    MISSING_INFORMATION: safeRequirements.filter((r) => r?.status === 'MISSING_INFORMATION').length,
  };

  return (
    <div id="requirements-matrix" className="space-y-5">
      {/* Header and Controls */}
      <div className="ar-card rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E5E2D9]">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#255A92]" />
              <h3 className="text-base font-bold text-[#1A2736] tracking-tight">
                Job Requirements Checklist
              </h3>
            </div>
            <p className="text-xs text-[#52606D] mt-0.5 font-normal">
              Each requirement from the job posting matched against what&apos;s on your resume
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#52606D]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search requirements or skills..."
              className="ar-input w-full pl-8 pr-3 py-1.5 text-xs font-medium"
            />
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-4">
          <span className="text-xs text-[#52606D] font-bold flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5 text-[#255A92]" />
            Show:
          </span>

          {(
            [
              { id: 'ALL' as const, text: 'All' },
              { id: 'PASS' as const, text: 'Met' },
              { id: 'CONDITIONAL' as const, text: 'Partial' },
              { id: 'BLOCKED' as const, text: 'Missing' },
              { id: 'MISSING_INFORMATION' as const, text: 'Unclear' },
            ]
          ).map(({ id: status, text }) => {
            const isSelected = statusFilter === status;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 border cursor-pointer ${
                  isSelected
                    ? 'bg-[#255A92] text-white border-[#255A92]'
                    : 'bg-[#FAF8F4] text-[#52606D] border-[#E5E2D9] hover:bg-[#ECE9E1] hover:text-[#1A2736]'
                }`}
              >
                <span>{text}</span>
                <span className={`text-xs font-mono tabular-nums ${
                  isSelected ? 'text-[#DCE7F3]' : 'text-[#52606D]'
                }`}>
                  ({counts[status]})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-4">
        {filteredRequirements.length === 0 ? (
          <div className="ar-card rounded-2xl p-8 text-center text-[#52606D] text-sm">
            No requirements match the active filter or search term.
          </div>
        ) : (
          filteredRequirements.map((req, idx) => {
            const config = getStatusConfig(req.status);
            const StatusIcon = config.icon;

            return (
              <div
                key={req.id || idx}
                className={`rounded-2xl border bg-white p-5 transition-colors space-y-4 ${config.cardBorder}`}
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
                        <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#FAF8F4] text-[#1A2736] border border-[#E5E2D9] font-semibold font-mono">
                          {req.category}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-[#1A2736] tracking-tight pt-1">
                      {req.requirement}
                    </h4>
                  </div>
                </div>

                {/* Evidence Quote from Resume */}
                <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-3.5 space-y-1.5">
                  <div className="text-xs font-semibold text-[#52606D] flex items-center gap-1.5">
                    <Quote className="w-3.5 h-3.5 text-[#255A92]" />
                    <span>What&apos;s on your resume</span>
                  </div>
                  <p className="text-xs text-[#1A2736] italic leading-relaxed bg-white border border-[#E5E2D9] rounded-lg p-2.5">
                    &quot;{req.evidence || 'No matching details found on your resume yet'}&quot;
                  </p>
                </div>

                {/* Analysis & Tips grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* How it compares */}
                  <div className="bg-[#FAF8F4] border border-[#E5E2D9] rounded-xl p-3">
                    <div className="font-bold text-[#1A2736] mb-1 text-xs">
                      How It Compares
                    </div>
                    <p className="text-[#52606D] leading-relaxed">
                      {req.analysis}
                    </p>
                  </div>

                  {/* How to address it */}
                  <div className="bg-[#EAF1F8]/70 border border-[#C5D7EA] rounded-xl p-3">
                    <div className="font-bold text-[#1D4672] mb-1 text-xs flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#255A92]" />
                      How to Address This
                    </div>
                    <p className="text-[#1A2736] leading-relaxed">
                      {req.mitigation || 'Highlight related experience and projects in your resume or interview.'}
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
