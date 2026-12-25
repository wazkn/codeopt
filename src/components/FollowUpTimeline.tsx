'use client';

import React from 'react';
import { CalendarDays, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { CLINICAL_FAMILY_RULES } from '@/data/clinical-families';
import type { TimelineMilestone } from '@/types/clinical';

interface FollowUpTimelineProps {
  timeline: TimelineMilestone[];
}

export function FollowUpTimeline({ timeline }: FollowUpTimelineProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-indigo-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Merged 1-Year Follow-Up Timeline
            </h2>
            <p className="text-xs text-slate-500">
              Deduplicated 12-month care &amp; testing schedule across all active diagnoses
            </p>
          </div>
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 border border-indigo-200">
          {timeline.length} Visit Milestones
        </span>
      </div>

      {timeline.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
          Add patient diagnoses above to generate a deduplicated 1-year care timeline.
        </div>
      ) : (
        <div className="relative mt-5 space-y-4 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-0.5 before:bg-slate-200">
          {timeline.map((milestone, idx) => (
            <div key={milestone.id} className="relative pl-10">
              {/* Timeline Dot */}
              <div
                className={`absolute left-1.5 top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                  idx === 0
                    ? 'border-[#4C36D6] bg-[#4C36D6] text-white'
                    : milestone.id === '24_72_hr'
                    ? 'border-rose-500 bg-rose-50 text-rose-600'
                    : milestone.id === 'week_2_4'
                    ? 'border-sky-500 bg-sky-50 text-sky-600'
                    : 'border-indigo-400 bg-white text-[#4C36D6]'
                }`}
              >
                <Clock className="h-2.5 w-2.5" />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-slate-300 hover:bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{milestone.label}</h3>
                    <p className="text-[11px] text-slate-500">{milestone.timeframeSubtitle}</p>
                  </div>
                  {milestone.isNcciSafe ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> NCCI-Safe
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                      <AlertTriangle className="h-3 w-3" /> {milestone.ncciConflicts.join(', ')}
                    </span>
                  )}
                </div>

                {/* Diagnoses reviewed */}
                {milestone.diagnoses.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {milestone.diagnoses.map((dx) => {
                      const fam = CLINICAL_FAMILY_RULES[dx.familyId];
                      return (
                        <span
                          key={dx.code}
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${fam.color}`}
                        >
                          {dx.shortLabel} ({dx.code})
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Scheduled Procedures */}
                {milestone.procedures.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {milestone.procedures.map((proc) => (
                      <div
                        key={proc.cpt}
                        className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900">{proc.cpt}</span>
                            {proc.modifiers.map((m) => (
                              <span
                                key={m}
                                className="rounded bg-sky-100 px-1 py-0.5 font-mono text-[9px] font-bold text-sky-800"
                              >
                                {m}
                              </span>
                            ))}
                            <span className="font-medium text-slate-800">{proc.shortName}</span>
                            {proc.deferredFromConflict && (
                              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700">
                                Staggered / Deferred
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-500">{proc.rationale}</p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-600">
                          ~${proc.estimatedFee}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Notes */}
                {milestone.notes.length > 0 && (
                  <ul className="mt-2.5 space-y-1 text-[11px] text-slate-600">
                    {milestone.notes.slice(0, 4).map((note, nIdx) => (
                      <li key={nIdx} className="leading-relaxed">
                        • {note}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
