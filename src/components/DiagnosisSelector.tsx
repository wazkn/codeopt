'use client';

import React, { useMemo, useRef, useState } from 'react';
import { CalendarClock, Plus, Search, Sparkles, X } from 'lucide-react';
import { searchIcd10 } from '@/lib/icd10-search';
import { CLINICAL_FAMILY_RULES, CLINICAL_PRESETS } from '@/data/clinical-families';
import { RETURN_WINDOW_LABELS } from '@/lib/care-plan-engine';
import type { DesiredReturnWindow, Icd10Entry } from '@/types/clinical';

interface DiagnosisSelectorProps {
  selectedDiagnoses: Icd10Entry[];
  desiredReturn: DesiredReturnWindow;
  onDesiredReturnChange: (val: DesiredReturnWindow) => void;
  onAdd: (entry: Icd10Entry) => void;
  onRemove: (code: string) => void;
  onLoadPreset: (codes: string[]) => void;
  onClearAll: () => void;
  totalCount: number;
}

export function DiagnosisSelector({
  selectedDiagnoses,
  desiredReturn,
  onDesiredReturnChange,
  onAdd,
  onRemove,
  onLoadPreset,
  onClearAll,
  totalCount,
}: DiagnosisSelectorProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedSet = useMemo(
    () => new Set(selectedDiagnoses.map((d) => d.code)),
    [selectedDiagnoses]
  );

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchIcd10(query, 30);
  }, [query]);

  const handleSelect = (entry: Icd10Entry) => {
    onAdd(entry);
    setQuery('');
    setOpen(false);
    inputRef.current?.focus();
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Patient Diagnoses (ICD-10-CM)</h2>
          <p className="text-xs text-slate-500">
            {totalCount.toLocaleString()} official FY 2026 codes — search code, name, or shorthand
            (<span className="font-mono text-slate-700">POAG</span>,{' '}
            <span className="font-mono text-slate-700">PDR</span>,{' '}
            <span className="font-mono text-slate-700">CHRPE</span>,{' '}
            <span className="font-mono text-slate-700">low vision</span>,{' '}
            <span className="font-mono text-slate-700">rosacea</span>).
          </p>
        </div>

        {/* Inline Target Return Visit Control */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5">
            <CalendarClock className="h-3.5 w-3.5 text-[#4C36D6]" />
            <label
              htmlFor="desired-return-select"
              className="text-[11px] font-semibold text-indigo-900 whitespace-nowrap"
            >
              See back in:
            </label>
            <select
              id="desired-return-select"
              value={desiredReturn}
              onChange={(e) => onDesiredReturnChange(e.target.value as DesiredReturnWindow)}
              className="bg-transparent text-xs font-bold text-[#4C36D6] focus:outline-none cursor-pointer"
            >
              {(Object.keys(RETURN_WINDOW_LABELS) as DesiredReturnWindow[]).map((key) => (
                <option key={key} value={key} className="text-slate-900">
                  {RETURN_WINDOW_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
          {selectedDiagnoses.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-slate-400 hover:text-rose-600 transition"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mt-3.5">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search diagnosis (e.g., S05.01XA, POAG, PDR, RP, low vision, CHRPE, rosacea, E11.9)..."
          aria-label="Search ICD-10 diagnoses"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4C36D6] focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
        />

        {open && query.trim() && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
            {results.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                No matching FY 2026 codes found for &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {results.map((entry) => {
                  const fam = CLINICAL_FAMILY_RULES[entry.familyId];
                  const alreadyAdded = selectedSet.has(entry.code);
                  return (
                    <li key={entry.code}>
                      <button
                        type="button"
                        disabled={alreadyAdded}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          if (!alreadyAdded) handleSelect(entry);
                        }}
                        className={`flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left transition ${
                          alreadyAdded
                            ? 'bg-slate-50 opacity-50 cursor-not-allowed'
                            : 'hover:bg-indigo-50/60'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {entry.code}
                            </span>
                            {entry.laterality !== 'NA' && entry.laterality !== 'UNSPECIFIED' && (
                              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {entry.laterality}
                              </span>
                            )}
                            <span
                              className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${fam.color}`}
                            >
                              {fam.shortTag}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                            {entry.description}
                          </p>
                        </div>
                        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#4C36D6] px-2.5 py-1 text-[11px] font-semibold text-white">
                          {alreadyAdded ? 'Added' : <><Plus className="h-3 w-3" /> Add</>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Selected Diagnosis Chips */}
      <div className="mt-3 flex flex-wrap gap-2">
        {selectedDiagnoses.length === 0 ? (
          <div className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-center text-xs text-slate-500">
            Add 1–10+ diagnoses above or pick a quick preset below.
          </div>
        ) : (
          selectedDiagnoses.map((dx) => {
            const fam = CLINICAL_FAMILY_RULES[dx.familyId];
            return (
              <div
                key={dx.code}
                className="flex max-w-full items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-2 text-xs transition hover:border-slate-300 hover:bg-white"
              >
                <span className="font-mono font-bold text-slate-900">{dx.code}</span>
                {dx.laterality !== 'NA' && dx.laterality !== 'UNSPECIFIED' && (
                  <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {dx.laterality}
                  </span>
                )}
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${fam.color}`}
                >
                  {fam.shortTag}
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(dx.code)}
                  aria-label={`Remove ${dx.code}`}
                  className="rounded-full p-0.5 text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Compact Preset Pills */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
        <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <Sparkles className="h-3 w-3 text-[#4C36D6]" /> Quick Cases:
        </span>
        {CLINICAL_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onLoadPreset(preset.codes)}
            title={preset.subtitle}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-[#4C36D6] transition"
          >
            {preset.label.replace('Verification Case: ', '')}
          </button>
        ))}
      </div>
    </section>
  );
}
