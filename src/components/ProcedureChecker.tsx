'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  DollarSign,
  FlaskConical,
  Info,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ALL_CPT_CODES,
  CHECKER_PROCEDURE_CODES,
  CPT_CATALOG,
  CPT_UI_GROUP_LABELS,
} from '@/data/cpt-codes';
import type {
  CptUiGroup,
  NcciFlag,
  ProcedureCheckResult,
  TimelineWindowId,
} from '@/types/clinical';

interface ProcedureCheckerProps {
  selectedCodes: string[];
  checkResult: ProcedureCheckResult;
  visitCode: string;
  onToggleCode: (code: string) => void;
  onSyncWithPlan: () => void;
  onDeferProcedure: (code: string, targetWindow: TimelineWindowId) => void;
}

function flagStyle(flag: NcciFlag) {
  switch (flag.severity) {
    case 'critical':
      return {
        wrap: 'border-red-300 bg-red-50 text-red-900',
        badge: 'bg-red-200 text-red-900',
        badgeLabel: 'Missing Dx',
        Icon: AlertOctagon,
      };
    case 'financial':
      return {
        wrap: 'border-rose-300 bg-rose-50 text-rose-900',
        badge: 'bg-rose-200 text-rose-900',
        badgeLabel: 'Financial Loss Flag',
        Icon: DollarSign,
      };
    case 'audit':
      return {
        wrap: 'border-purple-300 bg-purple-50 text-purple-900',
        badge: 'bg-purple-200 text-purple-900',
        badgeLabel: 'PPG / Audit Risk',
        Icon: ShieldAlert,
      };
    case 'scope':
      return {
        wrap: 'border-indigo-300 bg-indigo-50 text-indigo-900',
        badge: 'bg-indigo-200 text-indigo-900',
        badgeLabel: 'State Scope Check',
        Icon: Scale,
      };
    case 'warning':
      return {
        wrap: 'border-amber-300 bg-amber-50 text-amber-900',
        badge: 'bg-amber-200 text-amber-900',
        badgeLabel: 'Modifier / Global',
        Icon: AlertTriangle,
      };
    default:
      return {
        wrap: 'border-sky-200 bg-sky-50 text-sky-900',
        badge: 'bg-sky-200 text-sky-900',
        badgeLabel: 'Policy Note',
        Icon: Info,
      };
  }
}

export function ProcedureChecker({
  selectedCodes,
  checkResult,
  visitCode,
  onToggleCode,
  onSyncWithPlan,
  onDeferProcedure,
}: ProcedureCheckerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<CptUiGroup | 'quick'>('quick');
  const selectedSet = useMemo(() => new Set(selectedCodes), [selectedCodes]);

  const displayedCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return ALL_CPT_CODES.filter((code) => {
        const def = CPT_CATALOG[code];
        return (
          code.toLowerCase().includes(q) ||
          def.shortName.toLowerCase().includes(q) ||
          def.description.toLowerCase().includes(q)
        );
      });
    }
    if (activeGroup === 'quick') return CHECKER_PROCEDURE_CODES;
    return ALL_CPT_CODES.filter((code) => CPT_CATALOG[code].uiGroup === activeGroup);
  }, [searchQuery, activeGroup]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-sky-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Interactive Procedure Checker — All {ALL_CPT_CODES.length} Optometry CPT/HCPCS Codes
            </h2>
            <p className="text-xs text-slate-500">
              Search or browse every optometry code (T, F, 65xxx–68xxx, 765xx, 83xxx, 92xxx, 98xxx, 99xxx, A/J/S, V2020–V2799)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSyncWithPlan}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Sync with Today&apos;s Plan
        </button>
      </div>

      {/* Currently Selected Pills */}
      {selectedCodes.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-sky-100 bg-sky-50/60 p-2.5">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-sky-700">
            Active Today ({selectedCodes.length}):
          </span>
          {selectedCodes.map((code) => {
            const def = CPT_CATALOG[code];
            return (
              <button
                key={code}
                type="button"
                onClick={() => onToggleCode(code)}
                title={`Click to remove ${code} (${def?.shortName ?? ''})`}
                className="inline-flex items-center gap-1 rounded-md border border-sky-300 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-sky-900 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 transition"
              >
                {code}
                <X className="h-3 w-3 opacity-70" />
              </button>
            );
          })}
        </div>
      )}

      {/* Search Bar across all 292 codes */}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search all 292 CPT/HCPCS codes (e.g., 92137, OCT-A, 65855, SLT, 65778, amniotic, V2600, low vision, 2022F, 98000)..."
          aria-label="Search all optometry CPT and HCPCS procedure codes"
          className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear procedure search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      {!searchQuery.trim() && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveGroup('quick')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              activeGroup === 'quick'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Quick Top 15
          </button>
          {(Object.keys(CPT_UI_GROUP_LABELS) as CptUiGroup[]).map((group) => {
            const count = ALL_CPT_CODES.filter((c) => CPT_CATALOG[c].uiGroup === group).length;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setActiveGroup(group)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  activeGroup === group
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50'
                }`}
              >
                {CPT_UI_GROUP_LABELS[group]} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Procedure Toggle Grid */}
      <div className="mt-3 max-h-80 overflow-y-auto pr-1">
        {displayedCodes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No procedure codes match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {displayedCodes.map((code) => {
              const def = CPT_CATALOG[code];
              const active = selectedSet.has(code);
              const mods = checkResult.perCodeModifiers[code] || [];
              const hasFlag = checkResult.flags.some(
                (f) =>
                  f.affectedCodes.includes(code) &&
                  (f.severity === 'critical' || f.severity === 'financial' || f.severity === 'audit')
              );
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleCode(code)}
                  className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                    active
                      ? hasFlag
                        ? 'border-rose-400 bg-rose-50/70 ring-1 ring-rose-300'
                        : 'border-sky-500 bg-sky-50 ring-1 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="font-mono text-xs font-extrabold text-slate-900">{code}</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {def.isMipsQuality ? 'MIPS' : `$${def.estimatedMedicareFee}`}
                    </span>
                  </div>
                  <span className="mt-0.5 text-[11px] font-medium leading-tight text-slate-700 line-clamp-2">
                    {def.shortName}
                  </span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {def.globalDays > 0 && (
                      <span className="rounded bg-amber-100 px-1 py-0.5 text-[9px] font-semibold text-amber-800">
                        {def.globalDays}d global
                      </span>
                    )}
                    {def.stateScopeRestricted && (
                      <span className="rounded bg-indigo-100 px-1 py-0.5 text-[9px] font-semibold text-indigo-800">
                        Scope
                      </span>
                    )}
                    {def.nonCoveredMedicare && (
                      <span className="rounded bg-slate-200 px-1 py-0.5 text-[9px] font-semibold text-slate-700">
                        Non-Cov
                      </span>
                    )}
                  </div>
                  {active && mods.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {mods.map((m) => (
                        <span
                          key={m}
                          className="rounded bg-white/90 px-1 py-0.5 font-mono text-[9px] font-bold text-sky-800 border border-sky-200"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Financial & Compliance Summary Strip */}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Visit + Procedures (Gross)
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono text-lg font-extrabold text-slate-900">
              ${checkResult.estimatedGrossToday}
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {visitCode}
              {checkResult.visitModifiers.join('')}
            </span>
          </div>
        </div>
        <div
          className={`rounded-xl border p-3 ${
            checkResult.estimatedWriteOffRisk > 0
              ? 'border-rose-300 bg-rose-50'
              : 'border-emerald-200 bg-emerald-50'
          }`}
        >
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
            Bundling / Denial Risk
          </div>
          <div
            className={`mt-0.5 font-mono text-lg font-extrabold ${
              checkResult.estimatedWriteOffRisk > 0 ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            {checkResult.estimatedWriteOffRisk > 0
              ? `-$${checkResult.estimatedWriteOffRisk} at risk`
              : '$0 risk'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Projected Compliant Net*
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="font-mono text-lg font-extrabold text-teal-700">
              ${checkResult.estimatedNetToday}
            </span>
            {checkResult.isClean && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <CheckCircle2 className="h-3 w-3" /> Clean
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Real-time Compliance & Revenue Flags */}
      <div className="mt-4 space-y-2.5">
        {checkResult.flags.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            All selected procedures are NCCI-clean with supporting ICD-10 diagnoses and zero bundling
            conflicts.
          </div>
        ) : (
          checkResult.flags.map((flag) => {
            const { wrap, badge, badgeLabel, Icon } = flagStyle(flag);
            return (
              <div
                key={flag.id}
                className={`flex flex-col gap-2.5 rounded-xl border p-3.5 text-xs sm:flex-row sm:items-start sm:justify-between ${wrap}`}
              >
                <div className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${badge}`}>
                        {badgeLabel}
                      </span>
                      <span className="font-bold">{flag.title}</span>
                      {typeof flag.estimatedLossUsd === 'number' && flag.estimatedLossUsd > 0 && (
                        <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-rose-700 border border-rose-200">
                          ~${flag.estimatedLossUsd} risk
                        </span>
                      )}
                    </div>
                    <p className="mt-1 leading-relaxed">{flag.message}</p>
                    {flag.recommendedAction && (
                      <p className="mt-1 font-semibold opacity-90">
                        Tip: {flag.recommendedAction}
                      </p>
                    )}
                  </div>
                </div>
                {flag.deferrableCode && flag.deferTargetWindow && (
                  <button
                    type="button"
                    onClick={() => onDeferProcedure(flag.deferrableCode!, flag.deferTargetWindow!)}
                    className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-700 transition"
                  >
                    Defer {flag.deferrableCode} (NCCI-Safe)
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
