import { CPT_CATALOG, EQUIPMENT_LABELS } from '@/data/cpt-codes';
import { CLINICAL_FAMILY_RULES, TIMELINE_WINDOW_META } from '@/data/clinical-families';
import { findSupportingDiagnoses } from '@/lib/ncci-engine';
import type {
  CareMode,
  ClinicProfile,
  DesiredReturnWindow,
  Icd10Entry,
  InsurancePlanType,
  LaserStrategyTip,
  PayerGuidance,
  PlannedProcedure,
  ReturnVisitImpact,
  TimelineMilestone,
  TimelineWindowId,
  VisitCodeRecommendation,
  VisitPlan,
} from '@/types/clinical';

export const INSURANCE_PLAN_LABELS: Record<InsurancePlanType, string> = {
  medicare_part_b: 'Medicare Part B (Traditional)',
  medicare_advantage: 'Medicare Advantage (Part C)',
  commercial_medical: 'Commercial Medical (BCBS/UHC/Aetna)',
  vision_plan: 'Vision Plan (VSP / EyeMed)',
  medicaid: 'Medicaid / Managed Medicaid',
  self_pay: 'Self-Pay / Cash',
};

export const RETURN_WINDOW_LABELS: Record<DesiredReturnWindow, string> = {
  auto: 'Auto (Recommended PPG)',
  '24_72_hr': '24–72 Hours',
  week_1: '1 Week (Day 7)',
  week_2_4: '2–4 Weeks (Day 11+)',
  month_1: '1 Month',
  month_3: '3 Months',
  month_6: '6 Months',
  month_12: '12 Months',
};

function getLinkedLateralityMods(cptCode: string, supporting: Icd10Entry[]): string[] {
  const def = CPT_CATALOG[cptCode];
  if (!def || def.bilateral) return [];
  if (cptCode === '68761') return ['-E1..-E4'];
  if (cptCode === '83861' || cptCode === '83516') return ['-QW'];
  const lats = Array.from(new Set(supporting.map((d) => d.laterality)));
  if (lats.length === 1) {
    if (lats[0] === 'OD') return ['-RT'];
    if (lats[0] === 'OS') return ['-LT'];
  }
  if (lats.includes('OD') && lats.includes('OS')) return ['-RT/-LT'];
  if (lats.includes('OD')) return ['-RT'];
  if (lats.includes('OS')) return ['-LT'];
  return [];
}

function buildPayerGuidance(
  profile: ClinicProfile,
  diagnoses: Icd10Entry[],
  visitCode: VisitCodeRecommendation
): PayerGuidance {
  const hasMedicalDx = diagnoses.some(
    (d) => d.familyId !== 'refractive_error' && d.familyId !== 'routine_exam_other'
  );
  const label = INSURANCE_PLAN_LABELS[profile.insurancePlan];

  switch (profile.insurancePlan) {
    case 'vision_plan':
      return hasMedicalDx
        ? {
            planLabel: label,
            headline: 'Medical vs. Vision Coordination Required',
            summary:
              'Because active medical eye diagnoses are present, bill the office visit & diagnostic tests to the patient’s MEDICAL insurance—NOT the routine vision plan (unless using an authorized VSP Essential Medical Eye Care / EyeMed medical rider).',
            severity: 'warning',
            actionItems: [
              `Bill ${visitCode.code} + medical diagnostics to Medical insurance.`,
              'Reserve the Vision Plan for refraction (92015) and materials (frames/lenses V2020–V2799).',
              'Coordinate co-pays and document medical chief complaint clearly.',
            ],
          }
        : {
            planLabel: label,
            headline: 'Routine Vision Plan Eligible',
            summary:
              'Only routine/refractive diagnoses entered. Standard routine exam codes (S0620/S0621 or 92004/92014 + 92015) and optical V-codes apply.',
            severity: 'info',
            actionItems: [
              'Check frame/lens allowances & progressive/AR add-ons (V2750, V2781).',
              'Medical diagnostic tests (OCT/VF) require medical diagnosis & medical plan billing.',
            ],
          };
    case 'medicare_part_b':
      return {
        planLabel: label,
        headline: 'Medicare Part B Rules Active (MAC LCD + NCCI)',
        summary:
          'Refraction (92015) and routine vision codes (S0620/S0621) are statutorily non-covered. Strictly follow your jurisdiction’s LCDs and NCCI edits.',
        severity: 'info',
        actionItems: [
          'Collect patient-pay for 92015 refraction (non-covered).',
          'Post-cataract glasses (V2020–V2399) covered once per surgery under DME MAC with Z96.1/Z98.4.',
          'Obtain signed ABN before non-covered services like 92145 (if locally non-covered) or 0507T.',
        ],
      };
    case 'medicare_advantage':
      return {
        planLabel: label,
        headline: 'Medicare Advantage (Part C) — Verify Prior Auth & Riders',
        summary:
          'Follows Medicare LCD/NCCI baseline rules, but individual MA plans frequently require prior authorization for high-cost procedures and may include routine vision riders.',
        severity: 'warning',
        actionItems: [
          'Verify prior auth for amniotic membrane (65778), OCT-A (92137), and laser procedures (65855/66761/66821).',
          'Check whether the patient’s MA plan includes a supplemental vision allowance for 92015/glasses.',
        ],
      };
    case 'commercial_medical':
      return {
        planLabel: label,
        headline: 'Commercial Medical Plan Optimization',
        summary:
          'Commercial medical payers generally recognize 992xx MDM complexity and may reimburse consult codes (99242–99245) when requested by another provider.',
        severity: 'info',
        actionItems: [
          'Verify whether payer prefers E/M (992xx) vs Eye Visit (920xx) fee schedule.',
          'Watch payer-specific policies for scleral lenses (V2531), OCT-A (92137), and tear testing.',
        ],
      };
    case 'medicaid':
      return {
        planLabel: label,
        headline: 'Medicaid / Managed Medicaid Rules',
        summary:
          'Coverage varies by state; medical visits/diagnostics generally require documented medical necessity and optical benefits often have strict frequency limits.',
        severity: 'warning',
        actionItems: [
          'Confirm state Medicaid managed-care prior auth rules for lasers, 65778, and specialty CLs.',
          'Verify routine frame/lens frequency limits before dispensing V-codes.',
        ],
      };
    case 'self_pay':
      return {
        planLabel: label,
        headline: 'Self-Pay / Cash Workflow',
        summary:
          'No insurance NCCI claim-denial risk applies, though clinical AOA/AAO PPG safety, global surgical post-op expectations, and transparent Good Faith Estimates remain essential.',
        severity: 'highlight',
        actionItems: [
          'Provide a clear itemized Good Faith Estimate prior to testing or procedures.',
          'Keep clinical staging (e.g., separate-eye lasers, corneal healing checks) for patient safety.',
        ],
      };
  }
}

function buildReturnVisitImpact(
  profile: ClinicProfile,
  diagnoses: Icd10Entry[],
  todayProcedures: PlannedProcedure[]
): ReturnVisitImpact | null {
  if (profile.desiredReturn === 'auto') return null;

  const requestedLabel = RETURN_WINDOW_LABELS[profile.desiredReturn];
  const dayMap: Record<Exclude<DesiredReturnWindow, 'auto'>, number> = {
    '24_72_hr': 2,
    week_1: 7,
    week_2_4: 21,
    month_1: 30,
    month_3: 90,
    month_6: 180,
    month_12: 365,
  };
  const requestedDays = dayMap[profile.desiredReturn];

  const has90DayGlobal = todayProcedures.find((p) => p.globalDays === 90);
  const has10DayGlobal = todayProcedures.find((p) => p.globalDays === 10);
  const hasAcuteEmergency = diagnoses.some(
    (d) =>
      d.familyId === 'corneal_abrasion_trauma' ||
      d.familyId === 'corneal_foreign_body' ||
      d.familyId === 'ocular_burn_orbital_trauma' ||
      d.familyId === 'ocular_infection_herpes' ||
      d.familyId === 'glaucoma_angle_closure'
  );

  if (has90DayGlobal && requestedDays < 90) {
    return {
      requestedLabel,
      status: 'conflict',
      headline: `90-Day Global Period Conflict (${has90DayGlobal.cpt} ${has90DayGlobal.shortName})`,
      message: `Bringing the patient back at ${requestedLabel} falls INSIDE the 90-day global period of ${has90DayGlobal.cpt}. Routine follow-up will pay $0 (bundled). Append Modifier -24 ONLY if treating an unrelated condition.`,
      recommendedWindow: 'month_3',
    };
  }

  if (has10DayGlobal && requestedDays <= 10) {
    return {
      requestedLabel,
      status: 'conflict',
      headline: `10-Day Global Period Conflict (${has10DayGlobal.cpt} ${has10DayGlobal.shortName})`,
      message: `A return visit at ${requestedLabel} falls INSIDE the 10-day global period of ${has10DayGlobal.cpt}. Routine recheck will be bundled ($0). Shift to Day 11+ (2–4 Weeks) for a billable second-eye laser/diagnostic visit, OR append Modifier -24 if evaluating an unrelated acute issue.`,
      recommendedWindow: 'week_2_4',
    };
  }

  if (hasAcuteEmergency && requestedDays >= 30) {
    return {
      requestedLabel,
      status: 'caution',
      headline: 'Clinical Safety Warning: Acute Condition Needs Earlier Recheck',
      message: `This patient has an active acute ocular condition (e.g., corneal abrasion, trauma, burn, infection, or angle closure). Waiting ${requestedLabel} exceeds AAO/AOA PPG safety intervals—schedule a 24–72 hr acute check first.`,
      recommendedWindow: '24_72_hr',
    };
  }

  return {
    requestedLabel,
    status: 'optimal',
    headline: `Return Visit (${requestedLabel}) Is Clean & Billable`,
    message: `No global period or acute PPG safety conflicts detected for returning at ${requestedLabel}.`,
  };
}

function computeVisitCode(
  diagnoses: Icd10Entry[],
  profile: ClinicProfile,
  todayProcedures: PlannedProcedure[]
): VisitCodeRecommendation {
  const uniqueFamilies = Array.from(new Set(diagnoses.map((d) => d.familyId)));
  const tiers = uniqueFamilies.map((f) => CLINICAL_FAMILY_RULES[f].mdmProblemTier);
  const hasHigh = tiers.includes('high');
  const moderateCount = tiers.filter((t) => t === 'moderate').length;
  const lowCount = tiers.filter((t) => t === 'low').length;
  const hasAcute = uniqueFamilies.some((f) => CLINICAL_FAMILY_RULES[f].acute);
  const hasMinorProcedure = todayProcedures.some(
    (p) => CPT_CATALOG[p.cpt]?.category === 'minor_procedure'
  );
  const diagTestsCount = todayProcedures.filter(
    (p) => CPT_CATALOG[p.cpt]?.category === 'diagnostic'
  ).length;

  let mdmLevel: VisitCodeRecommendation['mdmLevel'] = 'Straightforward';
  let mdmProblems = '1 self-limited or minor problem.';
  let mdmRisk = 'Minimal risk of morbidity.';

  if (hasHigh && (diagnoses.length >= 2 || hasAcute)) {
    mdmLevel = 'High';
    mdmProblems = '1+ chronic/acute illness posing a threat to bodily function (vision).';
    mdmRisk = 'High risk medical decision making (urgent referral / laser / vision-threatening care).';
  } else if (hasHigh || moderateCount >= 2 || (moderateCount >= 1 && lowCount >= 1) || diagnoses.length >= 3) {
    mdmLevel = 'Moderate';
    mdmProblems = `${diagnoses.length} diagnoses across ${uniqueFamilies.length} condition families.`;
    mdmRisk = 'Moderate risk (prescription drug management / minor procedure decision-making).';
  } else if (moderateCount === 1 || lowCount >= 1 || diagnoses.length === 2) {
    mdmLevel = 'Low';
    mdmProblems = '1 stable chronic illness or 1 acute uncomplicated condition.';
    mdmRisk = 'Low risk of morbidity from testing/treatment.';
  }

  const mdmData =
    diagTestsCount >= 2
      ? `${diagTestsCount} diagnostic test(s) ordered & interpreted.`
      : diagTestsCount === 1
      ? '1 diagnostic test ordered & interpreted.'
      : 'Minimal separate diagnostic test data today.';

  const isNew = profile.patientType === 'new';
  const emCode =
    mdmLevel === 'High'
      ? isNew ? '99205' : '99215'
      : mdmLevel === 'Moderate'
      ? isNew ? '99204' : '99214'
      : mdmLevel === 'Low'
      ? isNew ? '99203' : '99213'
      : isNew ? '99202' : '99212';

  const eyeCode =
    mdmLevel === 'High' || mdmLevel === 'Moderate'
      ? isNew ? '92004' : '92014'
      : isNew ? '92002' : '92012';

  const emFee = CPT_CATALOG[emCode].estimatedMedicareFee;
  const eyeFee = CPT_CATALOG[eyeCode].estimatedMedicareFee;

  let chosenType: 'E/M' | 'Eye Visit' = 'E/M';
  if (profile.visitPreference === 'eye') {
    chosenType = 'Eye Visit';
  } else if (profile.visitPreference === 'em') {
    chosenType = 'E/M';
  } else {
    chosenType = emFee >= eyeFee ? 'E/M' : 'Eye Visit';
  }

  const code = chosenType === 'E/M' ? emCode : eyeCode;
  const alternativeCode = chosenType === 'E/M' ? eyeCode : emCode;
  const modifiers = hasMinorProcedure ? ['-25'] : [];

  const rationale =
    chosenType === 'E/M'
      ? `Selected ${code} (${mdmLevel} MDM) across ${uniqueFamilies.length} condition families${hasMinorProcedure ? ' + same-day minor procedure (-25 required)' : ''}.`
      : `Selected Eye Visit code ${code} per clinic preference; ensure exam & medical necessity elements are met.`;

  const alternativeNote =
    chosenType === 'E/M'
      ? `Alternative Eye Visit: ${alternativeCode} (~$${CPT_CATALOG[alternativeCode].estimatedMedicareFee}).`
      : `Alternative E/M: ${alternativeCode} (${mdmLevel} MDM, ~$${CPT_CATALOG[alternativeCode].estimatedMedicareFee}).`;

  return {
    code,
    codeType: chosenType,
    modifiers,
    mdmLevel,
    mdmProblems,
    mdmData,
    mdmRisk,
    rationale,
    estimatedFee: CPT_CATALOG[code].estimatedMedicareFee,
    alternativeCode,
    alternativeNote,
  };
}

export function buildCarePlanAndTimeline(
  diagnoses: Icd10Entry[],
  profile: ClinicProfile,
  mode: CareMode,
  userDeferredCodes: Record<string, TimelineWindowId> = {}
): { visitPlan: VisitPlan; timeline: TimelineMilestone[] } {
  const clinicalAlerts: VisitPlan['clinicalAlerts'] = [];
  const skippedMap = new Map<string, { cpt: string; shortName: string; equipmentLabel: string }>();
  const windowProcedures: Record<TimelineWindowId, PlannedProcedure[]> = {
    today: [],
    '24_72_hr': [],
    week_2_4: [],
    month_3: [],
    month_6: [],
    month_9: [],
    month_12: [],
  };
  const windowDiagnoses: Record<
    TimelineWindowId,
    Map<string, { code: string; shortLabel: string; familyId: Icd10Entry['familyId'] }>
  > = {
    today: new Map(),
    '24_72_hr': new Map(),
    week_2_4: new Map(),
    month_3: new Map(),
    month_6: new Map(),
    month_9: new Map(),
    month_12: new Map(),
  };
  const windowNotes: Record<TimelineWindowId, Set<string>> = {
    today: new Set(),
    '24_72_hr': new Set(),
    week_2_4: new Set(),
    month_3: new Set(),
    month_6: new Set(),
    month_9: new Set(),
    month_12: new Set(),
  };

  const activeFamilies = Array.from(new Set(diagnoses.map((d) => d.familyId)));
  const hasAcuteAbrasion =
    activeFamilies.includes('corneal_abrasion_trauma') ||
    activeFamilies.includes('corneal_foreign_body');

  for (const dx of diagnoses) {
    const rule = CLINICAL_FAMILY_RULES[dx.familyId];
    const shortLabel = `${rule.shortTag} ${dx.laterality !== 'NA' && dx.laterality !== 'UNSPECIFIED' ? dx.laterality : ''}`.trim();
    windowDiagnoses.today.set(dx.code, { code: dx.code, shortLabel, familyId: dx.familyId });
    for (const win of rule.protocols[mode].followUpWindows) {
      windowDiagnoses[win].set(dx.code, { code: dx.code, shortLabel, familyId: dx.familyId });
    }
  }

  for (const famId of activeFamilies) {
    const rule = CLINICAL_FAMILY_RULES[famId];
    const protocol = rule.protocols[mode];
    if (rule.requiresUrgentReferral && rule.urgentReferralNote) {
      clinicalAlerts.push({
        title: `Urgent Action — ${rule.label}`,
        message: rule.urgentReferralNote,
        severity: 'urgent',
      });
    }
    windowNotes.today.add(`${rule.shortTag}: ${protocol.guidanceSummary}`);

    for (const spec of protocol.procedures) {
      const def = CPT_CATALOG[spec.cpt];
      if (!def) continue;

      if (def.equipmentKey && !profile.equipment[def.equipmentKey]) {
        skippedMap.set(def.code, {
          cpt: def.code,
          shortName: def.shortName,
          equipmentLabel: EQUIPMENT_LABELS[def.equipmentKey],
        });
        continue;
      }

      let targetWindow: TimelineWindowId = spec.window;
      let deferredFlag = false;
      if (spec.window === 'today' && userDeferredCodes[spec.cpt]) {
        targetWindow = userDeferredCodes[spec.cpt];
        deferredFlag = true;
      }

      if (spec.cpt === '68761' && targetWindow === 'today' && hasAcuteAbrasion) {
        targetWindow = 'month_3';
        deferredFlag = true;
      }

      if (windowProcedures[targetWindow].some((p) => p.cpt === spec.cpt)) continue;

      const supporting = findSupportingDiagnoses(spec.cpt, diagnoses);
      const modifiers = getLinkedLateralityMods(spec.cpt, supporting);
      windowProcedures[targetWindow].push({
        cpt: spec.cpt,
        shortName: def.shortName,
        category: def.category,
        modifiers,
        linkedIcd10: supporting.map((d) => d.code),
        rationale: spec.note,
        estimatedFee: def.estimatedMedicareFee,
        globalDays: def.globalDays,
        deferredFromConflict: deferredFlag,
        window: targetWindow,
      });
    }
  }

  // === LASER PRIVILEGES & BILATERAL EYE-SPLITTING ENGINE ===
  let laserStrategyTip: LaserStrategyTip | null = null;
  if (profile.laserPrivileges && profile.equipment.laser_suite) {
    const poagDx = diagnoses.filter((d) => d.familyId === 'glaucoma_poag');
    const pacgDx = diagnoses.filter((d) => d.familyId === 'glaucoma_angle_closure');

    if (poagDx.length > 0 && mode !== 'minimal') {
      const sltDef = CPT_CATALOG['65855'];
      const isBilateral = poagDx.some((d) => d.laterality === 'OU') || (poagDx.some((d) => d.laterality === 'OD') && poagDx.some((d) => d.laterality === 'OS'));
      const firstMod = poagDx.some((d) => d.laterality === 'OS') && !poagDx.some((d) => d.laterality === 'OD' || d.laterality === 'OU') ? '-LT' : '-RT';

      if (!windowProcedures.today.some((p) => p.cpt === '65855')) {
        windowProcedures.today.push({
          cpt: '65855',
          shortName: `SLT — Laser Trabeculoplasty (${firstMod === '-RT' ? 'Right Eye' : 'Left Eye'})`,
          category: 'minor_procedure',
          modifiers: [firstMod],
          linkedIcd10: poagDx.map((d) => d.code),
          rationale: isBilateral
            ? 'Unilateral eye #1 today. Separating eyes past the 10-day global period optimizes reimbursement (200% vs 150%) & IOP safety.'
            : 'In-office SLT for IOP reduction (10-day global period).',
          estimatedFee: sltDef.estimatedMedicareFee,
          globalDays: 10,
          window: 'today',
        });
      }

      if (isBilateral) {
        const secondMod = firstMod === '-RT' ? '-LT' : '-RT';
        if (!windowProcedures.week_2_4.some((p) => p.cpt === '65855')) {
          windowProcedures.week_2_4.push({
            cpt: '65855',
            shortName: `SLT — Laser Trabeculoplasty (${secondMod === '-LT' ? 'Left Eye' : 'Right Eye'})`,
            category: 'minor_procedure',
            modifiers: [secondMod],
            linkedIcd10: poagDx.map((d) => d.code),
            rationale: 'Eye #2 staged after Day 10 global period ends → 100% separate payment ($228) instead of 50% bilateral cut.',
            estimatedFee: sltDef.estimatedMedicareFee,
            globalDays: 10,
            deferredFromConflict: true,
            window: 'week_2_4',
          });
        }
        laserStrategyTip = {
          code: '65855',
          title: 'Bilateral Laser Eye-Splitting Active — SLT (65855)',
          splitTotal: sltDef.estimatedMedicareFee * 2,
          sameDayTotal: Math.round(sltDef.estimatedMedicareFee * 1.5),
          gainUsd: sltDef.estimatedMedicareFee * 2 - Math.round(sltDef.estimatedMedicareFee * 1.5),
          summary: `Separate the eyes! Performing ${firstMod} today and ${secondMod} at Week 2–4 (Day 11+, after the 10-day global period) reimburses 100% + 100% = 200% instead of 150% same-day bilateral (-50), while allowing safer unilateral IOP spike monitoring.`,
        };
      }
    } else if (pacgDx.length > 0 && mode !== 'minimal') {
      const lpiDef = CPT_CATALOG['66761'];
      const isBilateral = pacgDx.some((d) => d.laterality === 'OU');
      if (!windowProcedures.today.some((p) => p.cpt === '66761')) {
        windowProcedures.today.push({
          cpt: '66761',
          shortName: 'LPI — Laser Peripheral Iridotomy (Eye #1)',
          category: 'minor_procedure',
          modifiers: ['-RT'],
          linkedIcd10: pacgDx.map((d) => d.code),
          rationale: 'Eye #1 LPI today; separate bilateral eyes past 10-day global for 200% payment & safety.',
          estimatedFee: lpiDef.estimatedMedicareFee,
          globalDays: 10,
          window: 'today',
        });
      }
      if (isBilateral) {
        if (!windowProcedures.week_2_4.some((p) => p.cpt === '66761')) {
          windowProcedures.week_2_4.push({
            cpt: '66761',
            shortName: 'LPI — Laser Peripheral Iridotomy (Eye #2)',
            category: 'minor_procedure',
            modifiers: ['-LT'],
            linkedIcd10: pacgDx.map((d) => d.code),
            rationale: 'Eye #2 staged after Day 10 global period ends → 100% separate payment.',
            estimatedFee: lpiDef.estimatedMedicareFee,
            globalDays: 10,
            deferredFromConflict: true,
            window: 'week_2_4',
          });
        }
        laserStrategyTip = {
          code: '66761',
          title: 'Bilateral Laser Eye-Splitting Active — LPI (66761)',
          splitTotal: lpiDef.estimatedMedicareFee * 2,
          sameDayTotal: Math.round(lpiDef.estimatedMedicareFee * 1.5),
          gainUsd: lpiDef.estimatedMedicareFee * 2 - Math.round(lpiDef.estimatedMedicareFee * 1.5),
          summary: `Staging LPI Right Eye today and Left Eye at Week 2–4 (Day 11+) pays 200% instead of 150% bilateral same-day.`,
        };
      }
    }
  } else if (diagnoses.some((d) => d.familyId === 'glaucoma_poag') && !profile.laserPrivileges && mode === 'maximal') {
    windowNotes.today.add('SLT Note: Laser privileges are OFF in Clinic Setup — consider referral for SLT if drops insufficient.');
  }

  // Ensure any user-deferred procedure is added BEFORE conflict resolution
  for (const [cptCode, targetWin] of Object.entries(userDeferredCodes)) {
    const alreadyExists = (Object.keys(windowProcedures) as TimelineWindowId[]).some(
      (w) => w !== 'today' && windowProcedures[w].some((p) => p.cpt === cptCode)
    );
    if (!alreadyExists) {
      const def = CPT_CATALOG[cptCode];
      if (!def) continue;
      const supporting = findSupportingDiagnoses(cptCode, diagnoses);
      windowProcedures[targetWin].push({
        cpt: cptCode,
        shortName: def.shortName,
        category: def.category,
        modifiers: getLinkedLateralityMods(cptCode, supporting),
        linkedIcd10: supporting.map((d) => d.code),
        rationale: 'Deferred from Today via Procedure Checker to keep claim NCCI-safe.',
        estimatedFee: def.estimatedMedicareFee,
        globalDays: def.globalDays,
        deferredFromConflict: true,
        window: targetWin,
      });
    }
  }

  const CANDIDATE_WINDOWS: TimelineWindowId[] = [
    'week_2_4',
    'month_3',
    'month_6',
    'month_9',
    'month_12',
  ];

  const findCleanWindowFor = (
    cpt: '92133' | '92250' | '92137',
    excludeWin: TimelineWindowId
  ): TimelineWindowId | null => {
    const startIdx = Math.max(0, CANDIDATE_WINDOWS.indexOf(excludeWin));
    const ordered = [
      ...CANDIDATE_WINDOWS.slice(startIdx + 1),
      ...CANDIDATE_WINDOWS.slice(0, startIdx),
    ];
    for (const candidate of ordered) {
      const list = windowProcedures[candidate];
      if (cpt === '92133' || cpt === '92137') {
        if (
          !list.some(
            (p) => p.cpt === '92133' || p.cpt === '92134' || p.cpt === '92137' || p.cpt === '92250'
          )
        ) {
          return candidate;
        }
      } else {
        if (!list.some((p) => p.cpt === '92133' || p.cpt === '92134' || p.cpt === '92137')) {
          return candidate;
        }
      }
    }
    return null;
  };

  for (const winId of Object.keys(windowProcedures) as TimelineWindowId[]) {
    const procs = windowProcedures[winId];
    const has92133 = procs.some((p) => p.cpt === '92133');
    const has92134 = procs.some((p) => p.cpt === '92134');

    if (has92133 && has92134) {
      const idx = procs.findIndex((p) => p.cpt === '92133');
      const [moved] = procs.splice(idx, 1);
      const cleanWin = findCleanWindowFor('92133', winId) ?? 'week_2_4';
      if (!windowProcedures[cleanWin].some((p) => p.cpt === '92133')) {
        moved.deferredFromConflict = true;
        moved.window = cleanWin;
        moved.rationale += ' (Auto-staggered to avoid NCCI Ind. 0 conflict with 92134.)';
        windowProcedures[cleanWin].push(moved);
      }
    }

    if (procs.some((p) => p.cpt === '92137') && (has92133 || has92134)) {
      const idx = procs.findIndex((p) => p.cpt === '92137');
      const [moved] = procs.splice(idx, 1);
      const cleanWin = findCleanWindowFor('92137', winId) ?? 'month_9';
      if (!windowProcedures[cleanWin].some((p) => p.cpt === '92137')) {
        moved.deferredFromConflict = true;
        moved.window = cleanWin;
        moved.rationale += ' (Auto-staggered to avoid NCCI bundling with OCT.)';
        windowProcedures[cleanWin].push(moved);
      }
    }

    const updatedProcs = windowProcedures[winId];
    const stillHasOct = updatedProcs.some(
      (p) => p.cpt === '92133' || p.cpt === '92134' || p.cpt === '92137'
    );
    const has92250 = updatedProcs.some((p) => p.cpt === '92250');
    if (has92250 && stillHasOct) {
      const idx = updatedProcs.findIndex((p) => p.cpt === '92250');
      const [moved] = updatedProcs.splice(idx, 1);
      const cleanWin = findCleanWindowFor('92250', winId);
      if (cleanWin && !windowProcedures[cleanWin].some((p) => p.cpt === '92250')) {
        moved.deferredFromConflict = true;
        moved.window = cleanWin;
        moved.rationale += ' (Auto-staggered to prevent NCCI Ind. 1 bundling with OCT.)';
        windowProcedures[cleanWin].push(moved);
      } else if (!cleanWin) {
        const alreadyScheduled = (Object.keys(windowProcedures) as TimelineWindowId[]).some((w) =>
          windowProcedures[w].some((p) => p.cpt === '92250')
        );
        if (!alreadyScheduled) {
          moved.deferredFromConflict = true;
          moved.window = 'month_9';
          moved.rationale += ' (Staggered from Day 0; dedicated photo visit recommended.)';
          windowProcedures.month_9.push(moved);
        }
      }
    }
  }

  const todayProcedures = windowProcedures.today;
  const visitCode = computeVisitCode(diagnoses, profile, todayProcedures);
  const estimatedTodayTotal =
    visitCode.estimatedFee + todayProcedures.reduce((sum, p) => sum + p.estimatedFee, 0);

  if (hasAcuteAbrasion && activeFamilies.includes('dry_eye_osd')) {
    clinicalAlerts.push({
      title: 'Clinical Caution — DES + Active Corneal Abrasion',
      message:
        'Avoid same-day punctal plugs (68761) during active corneal abrasion. Prioritize healing first, document failed conservative dry eye therapy, and reconsider plugs at Month 3.',
      severity: 'caution',
    });
  }

  const payerGuidance = buildPayerGuidance(profile, diagnoses, visitCode);
  const returnVisitImpact = buildReturnVisitImpact(profile, diagnoses, todayProcedures);

  const visitPlan: VisitPlan = {
    mode,
    visitCode,
    todayProcedures,
    skippedForEquipment: Array.from(skippedMap.values()),
    clinicalAlerts,
    payerGuidance,
    laserStrategyTip,
    returnVisitImpact,
    estimatedTodayTotal,
  };

  const timeline: TimelineMilestone[] = (
    Object.keys(TIMELINE_WINDOW_META) as TimelineWindowId[]
  )
    .filter(
      (winId) =>
        winId === 'today' ||
        windowDiagnoses[winId].size > 0 ||
        windowProcedures[winId].length > 0
    )
    .map((winId) => {
      const procs = windowProcedures[winId];
      const ncciConflicts: string[] = [];
      if (procs.some((p) => p.cpt === '92133') && procs.some((p) => p.cpt === '92134')) {
        ncciConflicts.push('92133 + 92134 mutually exclusive');
      }
      if (
        procs.some((p) => p.cpt === '92250') &&
        procs.some((p) => p.cpt === '92133' || p.cpt === '92134' || p.cpt === '92137')
      ) {
        ncciConflicts.push('92250 bundled with OCT');
      }

      const notesList = Array.from(windowNotes[winId]);
      if (winId === '24_72_hr' && hasAcuteAbrasion) {
        notesList.push('Confirm corneal re-epithelialization, rule out infiltrate, remove/replace BCL if indicated.');
      }
      if (winId === 'week_2_4' && procs.some((p) => p.deferredFromConflict)) {
        notesList.push('Staggered diagnostics/eye #2 laser scheduled here avoid NCCI bundling or global period cuts.');
      }
      if (winId === 'month_12') {
        notesList.push('Annual comprehensive DFE, updated systemic history/HbA1c, and PPG renewal.');
      }

      return {
        id: winId,
        label: TIMELINE_WINDOW_META[winId].label,
        timeframeSubtitle: TIMELINE_WINDOW_META[winId].subtitle,
        diagnoses: Array.from(windowDiagnoses[winId].values()),
        procedures: procs,
        notes: notesList,
        ncciConflicts,
        isNcciSafe: ncciConflicts.length === 0,
      };
    });

  return { visitPlan, timeline };
}
