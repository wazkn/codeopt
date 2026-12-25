'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FlaskConical,
  MapPin,
  Sliders,
  Zap,
} from 'lucide-react';
import { ClinicSetupDrawer } from '@/components/ClinicSetupDrawer';
import { DiagnosisSelector } from '@/components/DiagnosisSelector';
import { VisitPlanCard } from '@/components/VisitPlanCard';
import { ProcedureChecker } from '@/components/ProcedureChecker';
import { FollowUpTimeline } from '@/components/FollowUpTimeline';
import { ComplianceFooter } from '@/components/ComplianceFooter';
import { ALL_ICD10_ENTRIES, getIcd10ByCode } from '@/lib/icd10-search';
import {
  buildCarePlanAndTimeline,
  INSURANCE_PLAN_LABELS,
} from '@/lib/care-plan-engine';
import { evaluateProcedures } from '@/lib/ncci-engine';
import { lookupMacByLocation } from '@/data/mac-jurisdictions';
import { CLINICAL_PRESETS } from '@/data/clinical-families';
import { EQUIPMENT_LABELS } from '@/data/cpt-codes';
import type {
  CareMode,
  ClinicProfile,
  DesiredReturnWindow,
  EquipmentKey,
  Icd10Entry,
  TimelineWindowId,
} from '@/types/clinical';

type WorkspaceTab = 'plan' | 'checker' | 'timeline';

const INITIAL_PROFILE: ClinicProfile = {
  locationInput: '90210',
  visitPreference: 'auto',
  patientType: 'established',
  insurancePlan: 'medicare_part_b',
  laserPrivileges: false,
  minorSurgicalPrivileges: false,
  desiredReturn: 'auto',
  equipment: {
    oct: true,
    octa: true,
    vf: true,
    fundus_camera: true,
    pachymeter: true,
    hysteresis: true,
    topographer: true,
    tear_osmolarity: true,
    meibographer: true,
    ultrasound: true,
    biometer: true,
    electrophysiology: true,
    specular: true,
    laser_suite: true,
  },
};

function resolvePresetEntries(codes: string[]): Icd10Entry[] {
  return codes
    .map((c) => getIcd10ByCode(c))
    .filter((entry): entry is Icd10Entry => Boolean(entry));
}

export function CodeOptWorkspace() {
  const [profile, setProfile] = useState<ClinicProfile>(INITIAL_PROFILE);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('plan');
  const [mode, setMode] = useState<CareMode>('medium');
  const [selectedDiagnoses, setSelectedDiagnoses] = useState<Icd10Entry[]>(() =>
    resolvePresetEntries(CLINICAL_PRESETS[0].codes)
  );
  const [userDeferredCodes, setUserDeferredCodes] = useState<
    Record<string, TimelineWindowId>
  >({});
  const [checkerOverride, setCheckerOverride] = useState<string[] | null>(null);

  const { mac } = lookupMacByLocation(profile.locationInput);
  const equipmentKeys = Object.keys(EQUIPMENT_LABELS) as EquipmentKey[];
  const enabledGearCount = equipmentKeys.filter((k) => profile.equipment[k]).length;

  const { visitPlan, timeline } = useMemo(
    () => buildCarePlanAndTimeline(selectedDiagnoses, profile, mode, userDeferredCodes),
    [selectedDiagnoses, profile, mode, userDeferredCodes]
  );

  const checkerCodes = useMemo(() => {
    if (checkerOverride !== null) return checkerOverride;
    return visitPlan.todayProcedures.map((p) => p.cpt);
  }, [checkerOverride, visitPlan.todayProcedures]);

  const checkResult = useMemo(
    () => evaluateProcedures(checkerCodes, selectedDiagnoses, visitPlan.visitCode.code),
    [checkerCodes, selectedDiagnoses, visitPlan.visitCode.code]
  );

  const issueCount = checkResult.flags.filter(
    (f) => f.severity === 'critical' || f.severity === 'financial' || f.severity === 'audit'
  ).length;

  const handleResetTransient = () => {
    setCheckerOverride(null);
    setUserDeferredCodes({});
  };

  const handleAddDiagnosis = (entry: Icd10Entry) => {
    setSelectedDiagnoses((prev) =>
      prev.some((d) => d.code === entry.code) ? prev : [...prev, entry]
    );
    handleResetTransient();
  };

  const handleRemoveDiagnosis = (code: string) => {
    setSelectedDiagnoses((prev) => prev.filter((d) => d.code !== code));
    handleResetTransient();
  };

  const handleLoadPreset = (codes: string[]) => {
    setSelectedDiagnoses(resolvePresetEntries(codes));
    handleResetTransient();
  };

  const handleClearAll = () => {
    setSelectedDiagnoses([]);
    handleResetTransient();
  };

  const handleModeChange = (nextMode: CareMode) => {
    setMode(nextMode);
    handleResetTransient();
  };

  const handleToggleCheckerCode = (code: string) => {
    setCheckerOverride((prev) => {
      const current = prev !== null ? prev : visitPlan.todayProcedures.map((p) => p.cpt);
      return current.includes(code)
        ? current.filter((c) => c !== code)
        : [...current, code];
    });
  };

  const handleDeferProcedure = (code: string, targetWindow: TimelineWindowId) => {
    setUserDeferredCodes((prev) => ({ ...prev, [code]: targetWindow }));
    setCheckerOverride((prev) => {
      const current = prev !== null ? prev : visitPlan.todayProcedures.map((p) => p.cpt);
      return current.filter((c) => c !== code);
    });
  };

  const macLabel = mac
    ? `${
        mac.contractor.startsWith('First Coast')
          ? 'First Coast'
          : mac.contractor.startsWith('Palmetto')
          ? 'Palmetto'
          : mac.contractor.startsWith('National Government')
          ? 'NGS'
          : mac.contractor.split(' ')[0]
      } · ${mac.jurisdictionCode}`
    : 'Set ZIP';

  const payerShort = INSURANCE_PLAN_LABELS[profile.insurancePlan].split(' (')[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F6FA] text-slate-900">
      {/* Slim, Airy Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#6E5CF6] to-[#3B28C4] text-white shadow-xs">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="12" cy="12" r="7.5" />
                <path d="M7.5 16.5L16.5 7.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              codeopt<span className="text-[#4C36D6]">.</span>
            </span>
          </Link>

          {/* Clickable Summary Pills */}
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="hidden items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-100 transition sm:inline-flex whitespace-nowrap"
            >
              <MapPin className="h-3 w-3" /> {macLabel}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition sm:inline-flex whitespace-nowrap"
            >
              <CreditCard className="h-3 w-3 text-slate-500" /> {payerShort}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={`hidden items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition sm:inline-flex whitespace-nowrap ${
                profile.laserPrivileges
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              <Zap className="h-3 w-3" />
              {profile.laserPrivileges ? 'Laser ON' : 'Laser OFF'}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition whitespace-nowrap"
            >
              <Sliders className="h-3.5 w-3.5" />
              Clinic Setup
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px]">
                {enabledGearCount}/14
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {/* Focused Diagnosis & Return-Date Card */}
        <DiagnosisSelector
          selectedDiagnoses={selectedDiagnoses}
          desiredReturn={profile.desiredReturn}
          onDesiredReturnChange={(desiredReturn: DesiredReturnWindow) =>
            setProfile((prev) => ({ ...prev, desiredReturn }))
          }
          onAdd={handleAddDiagnosis}
          onRemove={handleRemoveDiagnosis}
          onLoadPreset={handleLoadPreset}
          onClearAll={handleClearAll}
          totalCount={ALL_ICD10_ENTRIES.length}
        />

        {/* Effortless 3-Tab Switcher */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-0">
          <div className="flex gap-1">
            {[
              {
                id: 'plan' as WorkspaceTab,
                label: "Today's Plan",
                icon: ClipboardCheck,
                badge: `${visitPlan.todayProcedures.length}`,
                badgeClass: 'bg-indigo-100 text-[#4C36D6]',
              },
              {
                id: 'checker' as WorkspaceTab,
                label: 'Procedure Checker',
                icon: FlaskConical,
                badge: issueCount > 0 ? `${issueCount} flag${issueCount > 1 ? 's' : ''}` : '292',
                badgeClass:
                  issueCount > 0
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-100 text-slate-600',
              },
              {
                id: 'timeline' as WorkspaceTab,
                label: '1-Year Timeline',
                icon: CalendarDays,
                badge: `${timeline.length} visits`,
                badgeClass: 'bg-emerald-100 text-emerald-700',
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative -mb-px inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition sm:text-sm ${
                    active
                      ? 'border-[#4C36D6] text-[#4C36D6]'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  <span
                    className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold sm:inline-block ${tab.badgeClass}`}
                  >
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Content — Spacious & Effortless */}
        {activeTab === 'plan' && (
          <VisitPlanCard
            mode={mode}
            onModeChange={handleModeChange}
            visitPlan={visitPlan}
          />
        )}

        {activeTab === 'checker' && (
          <ProcedureChecker
            selectedCodes={checkerCodes}
            checkResult={checkResult}
            visitCode={visitPlan.visitCode.code}
            onToggleCode={handleToggleCheckerCode}
            onSyncWithPlan={handleResetTransient}
            onDeferProcedure={handleDeferProcedure}
          />
        )}

        {activeTab === 'timeline' && <FollowUpTimeline timeline={timeline} />}
      </main>

      <ClinicSetupDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        profile={profile}
        onChange={setProfile}
      />

      <ComplianceFooter />
    </div>
  );
}
