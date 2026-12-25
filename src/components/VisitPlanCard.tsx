'use client';

import React from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Info,
  Wrench,
  Zap,
} from 'lucide-react';
import type { CareMode, VisitPlan } from '@/types/clinical';

interface VisitPlanCardProps {
  mode: CareMode;
  onModeChange: (mode: CareMode) => void;
  visitPlan: VisitPlan;
}

const MODE_OPTIONS: Array<{ id: CareMode; label: string; sub: string }> = [
  { id: 'minimal', label: 'Minimal', sub: 'Acute safety' },
  { id: 'medium', label: 'Medium (PPG)', sub: 'Standard AOA/AAO' },
  { id: 'maximal', label: 'Maximal', sub: 'Max covered' },
];

export function VisitPlanCard({ mode, onModeChange, visitPlan }: VisitPlanCardProps) {
  const {
    visitCode,
    todayProcedures,
    skippedForEquipment,
    clinicalAlerts,
    payerGuidance,
    laserStrategyTip,
    returnVisitImpact,
    estimatedTodayTotal,
  } = visitPlan;

  return (
    <section className="space-y-4">
      {/* Visit Code Hero + Mode Switcher */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#4C36D6]">
              Recommended Visit ({visitCode.codeType} · {visitCode.mdmLevel} MDM)
            </span>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-3xl font-extrabold tracking-tight text-slate-900">
                {visitCode.code}
                {visitCode.modifiers.length > 0 && (
                  <span className="ml-1 text-xl text-[#4C36D6]">
                    {visitCode.modifiers.join(' ')}
                  </span>
                )}
              </span>
              <span className="text-xs font-medium text-slate-500">
                est. ${visitCode.estimatedFee} · {visitCode.alternativeNote}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Mode Control */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onModeChange(opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-left transition ${
                      active
                        ? 'bg-white text-[#4C36D6] shadow-xs ring-1 ring-indigo-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <div className="text-xs font-bold leading-tight">{opt.label}</div>
                    <div className="text-[10px] text-slate-400">{opt.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                Today Est.*
              </div>
              <div className="font-mono text-xl font-extrabold text-[#4C36D6]">
                ${estimatedTodayTotal}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-xs text-slate-600">{visitCode.rationale}</p>

        <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600 sm:grid-cols-3">
          <div>
            <span className="font-bold text-slate-800">Problems:</span> {visitCode.mdmProblems}
          </div>
          <div>
            <span className="font-bold text-slate-800">Data:</span> {visitCode.mdmData}
          </div>
          <div>
            <span className="font-bold text-slate-800">Risk:</span> {visitCode.mdmRisk}
          </div>
        </div>
      </div>

      {/* Dynamic Return-Date Impact Card */}
      {returnVisitImpact && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 text-xs ${
            returnVisitImpact.status === 'conflict'
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : returnVisitImpact.status === 'caution'
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <div className="font-bold">{returnVisitImpact.headline}</div>
            <p className="mt-0.5 leading-relaxed">{returnVisitImpact.message}</p>
          </div>
        </div>
      )}

      {/* Bilateral Laser Eye-Splitting Revenue Banner */}
      {laserStrategyTip && (
        <div className="rounded-2xl border border-indigo-300 bg-gradient-to-r from-[#5B43E6] to-[#3B28C4] p-4 text-white shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Zap className="h-4 w-4 text-fuchsia-300" />
              </div>
              <div>
                <div className="text-sm font-bold">{laserStrategyTip.title}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-indigo-100">
                  {laserStrategyTip.summary}
                </p>
              </div>
            </div>
            <div className="shrink-0 rounded-xl bg-white/15 px-3.5 py-2 text-right backdrop-blur-xs">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-fuchsia-200">
                Split Eyes Gain
              </div>
              <div className="font-mono text-lg font-extrabold text-white">
                +${laserStrategyTip.gainUsd}
              </div>
              <div className="text-[10px] text-indigo-100">
                ${laserStrategyTip.splitTotal} vs ${laserStrategyTip.sameDayTotal}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payer Guidance (Vision vs Medical) */}
      <div
        className={`rounded-2xl border p-4 text-xs ${
          payerGuidance.severity === 'warning'
            ? 'border-amber-200 bg-amber-50/70 text-amber-950'
            : payerGuidance.severity === 'highlight'
            ? 'border-purple-200 bg-purple-50/70 text-purple-950'
            : 'border-sky-200 bg-sky-50/70 text-slate-800'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold">{payerGuidance.headline}</span>
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
                {payerGuidance.planLabel}
              </span>
            </div>
            <p className="mt-1 leading-relaxed text-slate-700">{payerGuidance.summary}</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-slate-700">
              {payerGuidance.actionItems.map((item, i) => (
                <span key={i}>• {item}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Urgent Clinical Alerts */}
      {clinicalAlerts.length > 0 && (
        <div className="space-y-2">
          {clinicalAlerts.map((alert, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs ${
                alert.severity === 'urgent'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <div className="font-bold">{alert.title}</div>
                <p className="mt-0.5 leading-relaxed">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Today's Recommended Procedures */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Procedures &amp; Tests Today ({todayProcedures.length})
          </h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> NCCI-Clean
          </span>
        </div>

        {todayProcedures.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500">
            No extra procedures needed today in <strong className="capitalize">{mode}</strong> mode.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {todayProcedures.map((proc) => (
              <div
                key={proc.cpt}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-extrabold text-slate-900">
                      {proc.cpt}
                    </span>
                    {proc.modifiers.map((mod) => (
                      <span
                        key={mod}
                        className="rounded bg-indigo-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4C36D6]"
                      >
                        {mod}
                      </span>
                    ))}
                    <span className="text-xs font-semibold text-slate-800">{proc.shortName}</span>
                    {proc.globalDays > 0 && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        {proc.globalDays}-day global
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{proc.rationale}</p>
                  {proc.linkedIcd10.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {proc.linkedIcd10.map((code) => (
                        <span
                          key={code}
                          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600"
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-slate-700">
                  ~${proc.estimatedFee}
                </span>
              </div>
            ))}
          </div>
        )}

        {skippedForEquipment.length > 0 && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500">
            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              <strong>Omitted (gear unchecked):</strong>{' '}
              {skippedForEquipment.map((s) => `${s.cpt} ${s.shortName}`).join(', ')}.
            </span>
          </div>
        )}

        <p className="mt-3 flex items-center gap-1 text-[10px] text-slate-400">
          <Info className="h-3 w-3 shrink-0" /> *Illustrative national non-facility Medicare estimates
          for modeling only.
        </p>
      </div>
    </section>
  );
}
