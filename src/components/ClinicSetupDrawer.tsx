'use client';

import React from 'react';
import {
  Building2,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Sliders,
  X,
  Zap,
} from 'lucide-react';
import { lookupMacByLocation } from '@/data/mac-jurisdictions';
import { EQUIPMENT_LABELS } from '@/data/cpt-codes';
import { INSURANCE_PLAN_LABELS } from '@/lib/care-plan-engine';
import type {
  ClinicProfile,
  EquipmentKey,
  InsurancePlanType,
  PatientType,
  VisitPreference,
} from '@/types/clinical';

interface ClinicSetupDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: ClinicProfile;
  onChange: (next: ClinicProfile) => void;
}

export function ClinicSetupDrawer({
  open,
  onClose,
  profile,
  onChange,
}: ClinicSetupDrawerProps) {
  if (!open) return null;

  const { mac, matchedLabel, isZipException } = lookupMacByLocation(profile.locationInput);
  const equipmentKeys = Object.keys(EQUIPMENT_LABELS) as EquipmentKey[];
  const enabledCount = equipmentKeys.filter((k) => profile.equipment[k]).length;

  const toggleEquipment = (key: EquipmentKey) => {
    onChange({
      ...profile,
      equipment: { ...profile.equipment, [key]: !profile.equipment[key] },
    });
  };

  const setAllEquipment = (val: boolean) => {
    const next = { ...profile.equipment };
    for (const k of equipmentKeys) next[k] = val;
    onChange({ ...profile, equipment: next });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close clinic setup"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
      />

      {/* Slide-Over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-[#4C36D6]">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Clinic Setup &amp; Privileges</h2>
              <p className="text-[11px] text-slate-500">
                Payer, MAC jurisdiction, laser scope &amp; 14-device gear list
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 text-xs">
          {/* 1. Insurance Plan (Vision vs Medical) */}
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Patient Insurance Plan
            </label>
            <select
              value={profile.insurancePlan}
              onChange={(e) =>
                onChange({ ...profile, insurancePlan: e.target.value as InsurancePlanType })
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              {(Object.keys(INSURANCE_PLAN_LABELS) as InsurancePlanType[]).map((key) => (
                <option key={key} value={key}>
                  {INSURANCE_PLAN_LABELS[key]}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Automatically surfaces Vision-vs-Medical coordination, prior-auth, ABN, or cash-pay rules.
            </p>
          </div>

          {/* 2. Privileges (Laser & Minor Surgical) */}
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Scope &amp; Privileges
            </div>
            <div className="space-y-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  profile.laserPrivileges
                    ? 'border-indigo-400 bg-indigo-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={profile.laserPrivileges}
                  onChange={(e) =>
                    onChange({
                      ...profile,
                      laserPrivileges: e.target.checked,
                      equipment: e.target.checked
                        ? { ...profile.equipment, laser_suite: true }
                        : profile.equipment,
                    })
                  }
                  className="mt-0.5 h-4 w-4 rounded accent-[#4C36D6]"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <Zap className="h-3.5 w-3.5 text-[#4C36D6]" />
                    Laser Privileges (SLT / LPI / YAG)
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                    Unlocks in-office laser recommendations and bilateral eye-splitting
                    (Day 0 OD → Day 11+ OS) for 200% vs. 150% reimbursement.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  profile.minorSurgicalPrivileges
                    ? 'border-indigo-400 bg-indigo-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={profile.minorSurgicalPrivileges}
                  onChange={(e) =>
                    onChange({ ...profile, minorSurgicalPrivileges: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded accent-[#4C36D6]"
                />
                <div>
                  <div className="font-bold text-slate-900">
                    Minor Surgical / Lid / Injection Privileges
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600">
                    Marks state-authorized lid excisions, chalazion removal, and ocular injections.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* 3. Visit Preferences */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Patient Type
              </label>
              <select
                value={profile.patientType}
                onChange={(e) =>
                  onChange({ ...profile, patientType: e.target.value as PatientType })
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="established">Established Pt</option>
                <option value="new">New Pt</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Visit Code Pref
              </label>
              <select
                value={profile.visitPreference}
                onChange={(e) =>
                  onChange({ ...profile, visitPreference: e.target.value as VisitPreference })
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="auto">Auto (Optimal Fee)</option>
                <option value="em">Prefer E/M (992xx)</option>
                <option value="eye">Prefer Eye (920xx)</option>
              </select>
            </div>
          </div>

          {/* 4. State / ZIP -> MAC Lookup */}
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Clinic State or ZIP (Medicare MAC)
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={profile.locationInput}
                onChange={(e) => onChange({ ...profile, locationInput: e.target.value })}
                placeholder="e.g. 90210, 33101, 22201, TX"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            {mac && (
              <div className="mt-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <Building2 className="h-3.5 w-3.5 text-sky-700" />
                      {mac.contractor} · {mac.jurisdictionCode}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-600">
                      {mac.regionLabel}
                      {matchedLabel ? ` · Matched ${matchedLabel}` : ''}
                    </div>
                    {isZipException && (
                      <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Northern VA Novitas JL Exception Applied
                      </span>
                    )}
                  </div>
                  <a
                    href={mac.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline"
                  >
                    Portal <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="mt-2.5 space-y-1.5 border-t border-sky-200/70 pt-2">
                  {mac.policyNotes.map((note) => (
                    <div key={note.topic} className="text-[11px] leading-snug text-slate-700">
                      <strong className="text-slate-900">{note.topic}:</strong> {note.summary}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 5. Full 14-Device Equipment Checklist */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Clinic Equipment ({enabledCount}/{equipmentKeys.length})
              </span>
              <div className="flex gap-2 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setAllEquipment(true)}
                  className="text-indigo-600 hover:underline"
                >
                  All on
                </button>
                <button
                  type="button"
                  onClick={() => setAllEquipment(false)}
                  className="text-slate-500 hover:underline"
                >
                  All off
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {equipmentKeys.map((key) => {
                const checked = profile.equipment[key];
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] font-medium transition select-none ${
                      checked
                        ? 'border-indigo-200 bg-indigo-50/70 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-400 line-through'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEquipment(key)}
                      className="h-3.5 w-3.5 rounded accent-[#4C36D6]"
                    />
                    <span className="truncate">{EQUIPMENT_LABELS[key]}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Changes apply instantaneously
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#4C36D6] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#3e2bc0] transition"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}
