import { CPT_CATALOG } from '@/data/cpt-codes';
import { CLINICAL_FAMILY_RULES } from '@/data/clinical-families';
import type {
  Icd10Entry,
  Laterality,
  NcciFlag,
  ProcedureCheckResult,
} from '@/types/clinical';

function lateralityToModifier(lat: Laterality): string | null {
  if (lat === 'OD') return '-RT';
  if (lat === 'OS') return '-LT';
  if (lat === 'OU') return '-RT/-LT (or bilateral)';
  return null;
}

export function findSupportingDiagnoses(
  cptCode: string,
  diagnoses: Icd10Entry[]
): Icd10Entry[] {
  const def = CPT_CATALOG[cptCode];
  if (!def) return [];
  if (def.supportedFamilies.length === 0) return diagnoses;
  return diagnoses.filter((dx) => def.supportedFamilies.includes(dx.familyId));
}

export function evaluateProcedures(
  selectedCodes: string[],
  diagnoses: Icd10Entry[],
  visitCode: string
): ProcedureCheckResult {
  const uniqueCodes = Array.from(new Set(selectedCodes)).filter((c) => Boolean(CPT_CATALOG[c]));
  const flags: NcciFlag[] = [];
  const perCodeModifiers: Record<string, string[]> = {};
  const perCodeLinkedDx: Record<string, string[]> = {};
  const visitModifiers: string[] = [];

  const hasAcuteAbrasionOrTrauma = diagnoses.some(
    (d) => d.familyId === 'corneal_abrasion_trauma' || d.familyId === 'corneal_foreign_body'
  );
  const hasPseudophakiaOrAphakia = diagnoses.some(
    (d) => d.code.startsWith('Z96.1') || d.code.startsWith('Z98.4') || d.code.startsWith('H27.0')
  );
  const hasMinorProcedure = uniqueCodes.some(
    (c) => CPT_CATALOG[c]?.category === 'minor_procedure'
  );

  // 1. Visit modifier -25 when minor procedure is billed same-day
  if (hasMinorProcedure) {
    visitModifiers.push('-25');
    const minorNames = uniqueCodes
      .filter((c) => CPT_CATALOG[c]?.category === 'minor_procedure')
      .map((c) => `${c} (${CPT_CATALOG[c].shortName})`)
      .join(', ');
    flags.push({
      id: 'mod-25-visit',
      category: 'modifier_global',
      severity: 'warning',
      title: `Append Modifier -25 to Visit Code ${visitCode}`,
      message: `Same-day minor procedure(s) selected: ${minorNames}. Documentation must clearly support a significant, separately identifiable evaluation beyond the pre-procedure work.`,
      affectedCodes: [visitCode, ...uniqueCodes.filter((c) => CPT_CATALOG[c]?.category === 'minor_procedure')],
      recommendedAction: `Bill ${visitCode}-25 with a distinct assessment & plan.`,
    });
  }

  // 2. Per-procedure supporting ICD-10, modifiers, global periods, scope & audit checks
  let estimatedGrossToday = CPT_CATALOG[visitCode]?.estimatedMedicareFee ?? 0;
  let estimatedWriteOffRisk = 0;

  for (const code of uniqueCodes) {
    const def = CPT_CATALOG[code];
    estimatedGrossToday += def.estimatedMedicareFee;
    const supporting = findSupportingDiagnoses(code, diagnoses);
    perCodeLinkedDx[code] = supporting.map((d) => d.code);
    const mods: string[] = [];

    // MIPS Category II tracking codes
    if (def.isMipsQuality) {
      perCodeModifiers[code] = [];
      flags.push({
        id: `mips-${code}`,
        category: 'ppg_audit',
        severity: 'info',
        title: `MIPS / Quality Tracking Code: ${code} ($0)`,
        message: `${def.description}. Non-payable reporting code with zero NCCI bundling risk.`,
        affectedCodes: [code],
      });
      continue;
    }

    // Missing supporting ICD-10 (only warn for billable diagnostic/procedure/optical codes with defined families)
    if (
      def.supportedFamilies.length > 0 &&
      supporting.length === 0
    ) {
      flags.push({
        id: `missing-dx-${code}`,
        category: 'missing_dx',
        severity: 'critical',
        title: `Missing Supporting ICD-10 for ${code} (${def.shortName})`,
        message: `None of the active diagnoses medically justify ${code}. Billing without a covered diagnosis will trigger a claim denial.`,
        affectedCodes: [code],
        estimatedLossUsd: def.estimatedMedicareFee,
        recommendedAction: `Remove ${code} or add a medically necessary supporting diagnosis.`,
      });
      estimatedWriteOffRisk += def.estimatedMedicareFee;
    } else if (!def.bilateral) {
      if (['68760', '68761', '68801', '68810', '68840', '68841', '67700', '67800', '67801', '67805', '67810', '67820', '67825', '67840', '67938', '68440'].includes(code)) {
        mods.push('-E1..-E4');
      } else if (code === '83861' || code === '83516') {
        mods.push('-QW');
      } else if (supporting.length > 0) {
        const distinctLats = Array.from(new Set(supporting.map((d) => d.laterality)));
        if (distinctLats.length === 1) {
          const latMod = lateralityToModifier(distinctLats[0]);
          if (latMod) mods.push(latMod);
        } else if (distinctLats.includes('OD') && distinctLats.includes('OS')) {
          mods.push('-RT/-LT');
        } else if (distinctLats.includes('OD')) {
          mods.push('-RT');
        } else if (distinctLats.includes('OS')) {
          mods.push('-LT');
        } else {
          mods.push('-RT/-LT');
        }
      }
    }

    perCodeModifiers[code] = mods;

    // State Scope-of-Practice Notice for laser / surgical / injection codes
    if (def.stateScopeRestricted) {
      const isLaser = ['65855', '66761', '66821'].includes(code);
      flags.push({
        id: `scope-${code}`,
        category: 'scope_notice',
        severity: 'scope',
        title: `State Scope-of-Practice Check: ${code} (${def.shortName})`,
        message: isLaser
          ? `${code} is an in-office laser procedure authorized for optometrists only in specific US states. Verify your state board laser privileges before performing or billing.`
          : `${code} is a surgical or injection procedure authorized for optometrists only in specific US states. Verify your state board scope before performing or billing.`,
        affectedCodes: [code],
      });

      // Bilateral Eye-Splitting Optimization Tip for Laser Procedures (SLT / LPI / YAG)
      if (isLaser && supporting.some((d) => d.laterality === 'OU')) {
        const fee = def.estimatedMedicareFee;
        const splitTotal = fee * 2;
        const sameDayTotal = Math.round(fee * 1.5);
        const gain = splitTotal - sameDayTotal;
        flags.push({
          id: `laser-split-${code}`,
          category: 'financial_loss',
          severity: 'financial',
          title: `Eye-Splitting Revenue Tip: Stage ${code} (${def.shortName}) Across Separate Visits`,
          message: `Because this condition is bilateral (OU), performing BOTH eyes same-day with -50 pays ~150% ($${sameDayTotal}). Performing Right Eye (${code}-RT) today and Left Eye (${code}-LT) after the ${def.globalDays}-day global period pays 100% + 100% = 200% ($${splitTotal}) — +$${gain} compliant revenue and safer unilateral post-op IOP monitoring!`,
          affectedCodes: [code],
          estimatedLossUsd: gain,
          recommendedAction: `Bill ${code}-RT today and schedule ${code}-LT for ${def.globalDays === 90 ? 'Month 3+' : 'Day 11+ (Week 2–4)'}.`,
        });
      }
    }

    // 10-day and 90-day Global Period Warnings
    if (def.globalDays === 90) {
      flags.push({
        id: `global-90-${code}`,
        category: 'modifier_global',
        severity: 'warning',
        title: `90-Day Major Global Period Triggered (${code} ${def.shortName})`,
        message: `${code} carries a 90-day global surgical period. Routine post-op follow-ups within 90 days are bundled into the procedure fee; unrelated E/M visits require Modifier -24.`,
        affectedCodes: [code],
        recommendedAction: 'Track 90-day post-op window; use -24 for unrelated medical visits.',
      });
    } else if (def.globalDays === 10) {
      flags.push({
        id: `global-10-${code}`,
        category: 'modifier_global',
        severity: 'warning',
        title: `10-Day Global Period Triggered (${code} ${def.shortName})`,
        message:
          code === '68761' && hasAcuteAbrasionOrTrauma
            ? '68761 carries a 10-day global surgical period. Because this patient ALSO has an acute corneal abrasion/trauma requiring a 24–72 hr recheck, that follow-up visit will fall inside the 10-day global period and will bundle unless billed with Modifier -24 (unrelated E/M). Also specify eyelid modifiers (-E1..-E4).'
            : `${code} carries a 10-day global surgical period. Routine post-op checks within 10 days are bundled; unrelated E/Ms require Modifier -24.${code.startsWith('678') || code.startsWith('687') ? ' Specify eyelid modifiers (-E1..-E4).' : ''}`,
        affectedCodes: [code],
        recommendedAction: 'Plan Modifier -24 if an unrelated acute follow-up falls inside 10 days.',
      });
    }

    // PPG / Audit risk: Punctal plugs during active corneal abrasion
    if (code === '68761') {
      if (hasAcuteAbrasionOrTrauma) {
        flags.push({
          id: 'audit-68761-abrasion',
          category: 'ppg_audit',
          severity: 'audit',
          title: 'PPG / Audit Risk: Punctal Plugs (68761) During Active Corneal Abrasion',
          message:
            'Placing punctal plugs during an acute corneal abrasion/trauma is generally not supported by AAO/TFOS DEWS II guidelines (risk of trapping inflammatory mediators/debris and delaying epithelial care). MAC LCDs also require documented failure of conservative dry eye therapy first.',
          affectedCodes: ['68761'],
          deferrableCode: '68761',
          deferTargetWindow: 'month_3',
          recommendedAction: 'Defer 68761 until corneal abrasion heals and conservative dry eye therapy failure is documented.',
        });
      } else {
        flags.push({
          id: 'audit-68761-conservative',
          category: 'ppg_audit',
          severity: 'info',
          title: 'Documentation Reminder: Conservative DES Trial for 68761',
          message:
            'Medicare MACs require chart documentation that artificial tears/conservative dry eye therapy failed before covering punctal plug occlusion.',
          affectedCodes: ['68761'],
        });
      }
    }

    // Medicare Non-Covered / ABN reminder for V-codes, 92015, S0620/S0621, 0507T
    if (def.nonCoveredMedicare) {
      const isPostCatVCode =
        code.startsWith('V21') || code.startsWith('V22') || code.startsWith('V23') || code === 'V2020';
      if (!(isPostCatVCode && hasPseudophakiaOrAphakia)) {
        flags.push({
          id: `noncov-${code}`,
          category: 'ppg_audit',
          severity: 'info',
          title: `Medicare Non-Covered / Commercial Benefit: ${code}`,
          message: isPostCatVCode
            ? `${code} (${def.shortName}) is only covered by Medicare DME MAC once after cataract extraction (add Z96.1/Z98.4 if applicable); otherwise patient-pay or vision plan.`
            : `${code} (${def.shortName}) is generally non-covered by Traditional Medicare (statutorily excluded or vision-plan/patient-pay). Confirm ABN/payer benefit.`,
          affectedCodes: [code],
        });
      }
    }

    // Frequency / coverage audit notes
    if (def.lifetimeOnce) {
      flags.push({
        id: `freq-${code}`,
        category: 'ppg_audit',
        severity: 'info',
        title: `Frequency Limit: ${code} (${def.shortName})`,
        message: `${def.annualFrequencyNorm}. Verify prior claim history before billing again unless corneal surgery or new pathology occurred.`,
        affectedCodes: [code],
      });
    }

    if (code === '92145') {
      flags.push({
        id: 'audit-92145-mac',
        category: 'ppg_audit',
        severity: 'info',
        title: 'Local Coverage Check: Corneal Hysteresis (92145)',
        message:
          'Verify active local MAC LCD coverage before billing 92145 to Medicare; some jurisdictions require an ABN if deemed non-covered.',
        affectedCodes: ['92145'],
      });
    }
  }

  // 3. NCCI Procedure-to-Procedure (PTP) bundling checks
  const has92133 = uniqueCodes.includes('92133');
  const has92134 = uniqueCodes.includes('92134');
  const has92137 = uniqueCodes.includes('92137');
  const has92250 = uniqueCodes.includes('92250');
  const has92071 = uniqueCodes.includes('92071');
  const has65778 = uniqueCodes.includes('65778');
  const has65779 = uniqueCodes.includes('65779');
  const hasTelehealth = uniqueCodes.some((c) => CPT_CATALOG[c]?.category === 'telehealth');

  // HARD MUTUALLY EXCLUSIVE: 92133 vs 92134 (Indicator 0)
  if (has92133 && has92134) {
    const loss = Math.min(
      CPT_CATALOG['92133'].estimatedMedicareFee,
      CPT_CATALOG['92134'].estimatedMedicareFee
    );
    estimatedWriteOffRisk += loss;
    flags.push({
      id: 'ncci-92133-92134',
      category: 'financial_loss',
      severity: 'financial',
      title: 'Financial Loss Flag: NCCI Indicator 0 (92133 + 92134 Mutually Exclusive)',
      message:
        'OCT Optic Nerve (92133) and OCT Retina (92134) CANNOT be unbundled on the same date of service—even with modifier -59 or -XS. One code will be automatically denied/written off.',
      affectedCodes: ['92133', '92134'],
      estimatedLossUsd: loss,
      deferrableCode: '92133',
      deferTargetWindow: 'week_2_4',
      recommendedAction: 'Keep 92134 today and defer 92133 to an OCT-free follow-up visit.',
    });
  }

  // OCT-A (92137) bundled with 92133 / 92134
  if (has92137 && (has92133 || has92134)) {
    const octPeers = [has92133 ? '92133' : null, has92134 ? '92134' : null].filter(Boolean) as string[];
    const loss = Math.min(
      CPT_CATALOG['92137'].estimatedMedicareFee,
      ...octPeers.map((c) => CPT_CATALOG[c].estimatedMedicareFee)
    );
    estimatedWriteOffRisk += loss;
    flags.push({
      id: 'ncci-92137-oct',
      category: 'financial_loss',
      severity: 'financial',
      title: `Financial Loss Flag: OCT-A Bundling Risk (92137 + ${octPeers.join('/')})`,
      message:
        'OCT Angiography (92137) includes/overlaps posterior segment OCT (92133/92134). Billing both same-day risks bundling denial of the lower-value scan.',
      affectedCodes: ['92137', ...octPeers],
      estimatedLossUsd: loss,
      deferrableCode: '92137',
      deferTargetWindow: 'week_2_4',
      recommendedAction: 'Bill either 92137 OR 92134/92133 today and defer the other to a separate visit.',
    });
  }

  // BUNDLED (Indicator 1): 92250 vs 92133 / 92134 / 92137
  if (has92250 && (has92133 || has92134 || has92137)) {
    const octCodes = [
      has92133 ? '92133' : null,
      has92134 ? '92134' : null,
      has92137 ? '92137' : null,
    ].filter(Boolean) as string[];
    const loss = CPT_CATALOG['92250'].estimatedMedicareFee;
    estimatedWriteOffRisk += loss;
    if (!perCodeModifiers['92250'].includes('-59/-XS')) {
      perCodeModifiers['92250'].push('-59/-XS (if unbundled)');
    }
    flags.push({
      id: 'ncci-92250-oct',
      category: 'financial_loss',
      severity: 'financial',
      title: `Financial Loss Flag: NCCI Bundling Risk (92250 + ${octCodes.join('/')})`,
      message:
        'Fundus photography (92250) is bundled with posterior segment OCT/OCT-A (92133/92134/92137) under NCCI Indicator 1. Same-day billing faces high denial/audit scrutiny unless separate non-overlapping pathology is documented with -59/-XS.',
      affectedCodes: ['92250', ...octCodes],
      estimatedLossUsd: loss,
      deferrableCode: '92250',
      deferTargetWindow: 'week_2_4',
      recommendedAction:
        'Defer 92250 (Optos/Fundus Photo) to an OCT-free follow-up visit to capture 100% compliant reimbursement.',
    });
  }

  // Amniotic membrane (65778/65779) vs BCL (92071) same-day overlap
  if (has92071 && (has65778 || has65779)) {
    const amCode = has65778 ? '65778' : '65779';
    const loss = CPT_CATALOG['92071'].estimatedMedicareFee;
    estimatedWriteOffRisk += loss;
    flags.push({
      id: 'ncci-bcl-amniotic',
      category: 'financial_loss',
      severity: 'financial',
      title: `Financial Loss Flag: BCL (92071) + Amniotic Membrane (${amCode}) Overlap`,
      message: `Do not bill Bandage Contact Lens (92071) on the same eye same-day as self-retaining/sutured amniotic membrane (${amCode}). The carrier ring/protective lens function overlaps unless placed on contralateral eyes (-RT vs -LT).`,
      affectedCodes: ['92071', amCode],
      estimatedLossUsd: loss,
      recommendedAction: `Remove 92071 if both are for the same eye, or verify distinct -RT/-LT modifiers.`,
    });
  }

  // Telehealth billed same-day with in-person office visit
  if (hasTelehealth && (visitCode.startsWith('992') || visitCode.startsWith('920'))) {
    const thCodes = uniqueCodes.filter((c) => CPT_CATALOG[c]?.category === 'telehealth');
    const loss = thCodes.reduce((s, c) => s + CPT_CATALOG[c].estimatedMedicareFee, 0);
    estimatedWriteOffRisk += loss;
    flags.push({
      id: 'ncci-telehealth-office',
      category: 'financial_loss',
      severity: 'financial',
      title: `Bundling Flag: Telehealth (${thCodes.join(', ')}) + In-Person Visit (${visitCode})`,
      message:
        'A telehealth/phone/online E/M code cannot be billed on the same day for the same condition as an in-person office visit (992xx/920xx).',
      affectedCodes: [visitCode, ...thCodes],
      estimatedLossUsd: loss,
      recommendedAction: 'Bill only the in-person office visit code for today.',
    });
  }

  // 4. Warn if PDR/RD/Wet AMD exists and user turned off ALL retinal diagnostics
  const urgentRetina = diagnoses.find(
    (d) => CLINICAL_FAMILY_RULES[d.familyId]?.requiresUrgentReferral && d.familyId !== 'ocular_burn_orbital_trauma'
  );
  if (urgentRetina && !has92134 && !has92250 && !has92137) {
    flags.push({
      id: 'ppg-missing-retina-img',
      category: 'ppg_audit',
      severity: 'info',
      title: `PPG Note: No Retinal Imaging Selected for ${urgentRetina.code}`,
      message: `${CLINICAL_FAMILY_RULES[urgentRetina.familyId].label} typically warrants OCT Retina (92134), OCT-A (92137), or Fundus Photo (92250) alongside urgent retina referral.`,
      affectedCodes: [],
    });
  }

  const estimatedNetToday = Math.max(0, estimatedGrossToday - estimatedWriteOffRisk);
  const isClean = flags.every(
    (f) => f.severity !== 'critical' && f.severity !== 'financial' && f.severity !== 'audit'
  );

  return {
    selectedCodes: uniqueCodes,
    visitModifiers,
    perCodeModifiers,
    perCodeLinkedDx,
    flags,
    estimatedGrossToday,
    estimatedNetToday,
    estimatedWriteOffRisk,
    isClean,
  };
}
