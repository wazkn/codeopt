export type Laterality = 'OD' | 'OS' | 'OU' | 'UNSPECIFIED' | 'NA';

export type CareMode = 'minimal' | 'medium' | 'maximal';

export type VisitPreference = 'auto' | 'em' | 'eye';

export type PatientType = 'established' | 'new';

export type InsurancePlanType =
  | 'medicare_part_b'
  | 'medicare_advantage'
  | 'commercial_medical'
  | 'vision_plan'
  | 'medicaid'
  | 'self_pay';

export type DesiredReturnWindow =
  | 'auto'
  | '24_72_hr'
  | 'week_1'
  | 'week_2_4'
  | 'month_1'
  | 'month_3'
  | 'month_6'
  | 'month_12';

export type EquipmentKey =
  | 'oct'
  | 'octa'
  | 'vf'
  | 'fundus_camera'
  | 'pachymeter'
  | 'hysteresis'
  | 'topographer'
  | 'tear_osmolarity'
  | 'meibographer'
  | 'ultrasound'
  | 'biometer'
  | 'electrophysiology'
  | 'specular'
  | 'laser_suite';

export type FamilyId =
  | 'corneal_abrasion_trauma'
  | 'corneal_foreign_body'
  | 'diabetic_retinopathy_pdr'
  | 'diabetic_retinopathy_npdr'
  | 'diabetic_macular_edema'
  | 'glaucoma_poag'
  | 'glaucoma_angle_closure'
  | 'glaucoma_suspect'
  | 'dry_eye_osd'
  | 'amd_wet'
  | 'amd_dry'
  | 'cataract'
  | 'corneal_dystrophy_keratoconus'
  | 'anterior_uveitis'
  | 'conjunctivitis_blepharitis'
  | 'retinal_detachment_tear_pvd'
  | 'retinal_vascular_occlusion'
  | 'epiretinal_membrane_macular_hole'
  | 'optic_neuropathy'
  | 'amblyopia_strabismus'
  | 'refractive_error'
  | 'high_risk_medication'
  | 'low_vision_blindness'
  | 'hereditary_retinal_dystrophy'
  | 'ocular_oncology_nevus_chrpe'
  | 'ocular_infection_herpes'
  | 'ocular_burn_orbital_trauma'
  | 'neuro_ophthalmic_systemic'
  | 'congenital_ocular_anomaly'
  | 'general_anterior_segment'
  | 'general_posterior_segment'
  | 'routine_exam_other';

export type CptUiGroup =
  | 'office_visits'
  | 'telehealth_snf_home'
  | 'imaging_oct_retina'
  | 'glaucoma_vf_ultrasound'
  | 'anterior_tear_lab'
  | 'minor_procedures_lids'
  | 'laser_surgical'
  | 'contact_lens_binocular'
  | 'low_vision_prosthetics'
  | 'optical_vcodes'
  | 'drugs_supplies_hcpcs'
  | 'mips_quality_cat3';

/** Compact record stored in src/data/icd10-optometry.json */
export interface Icd10RawEntry {
  c: string; // code (e.g., S05.01XA)
  d: string; // official description
  l: Laterality;
  s: string; // severity
  f: FamilyId;
}

export interface Icd10Entry {
  code: string;
  description: string;
  laterality: Laterality;
  severity: string;
  familyId: FamilyId;
}

export type ClinicEquipment = Record<EquipmentKey, boolean>;

export interface ClinicProfile {
  locationInput: string;
  visitPreference: VisitPreference;
  patientType: PatientType;
  insurancePlan: InsurancePlanType;
  laserPrivileges: boolean;
  minorSurgicalPrivileges: boolean;
  desiredReturn: DesiredReturnWindow;
  equipment: ClinicEquipment;
}

export interface MacPolicyNote {
  topic: string;
  codes: string;
  summary: string;
}

export interface MacJurisdiction {
  id: string;
  contractor: string;
  jurisdictionCode: string;
  regionLabel: string;
  states: string[];
  portalUrl: string;
  policyNotes: MacPolicyNote[];
}

export interface CptCodeDef {
  code: string;
  shortName: string;
  description: string;
  category:
    | 'visit_em'
    | 'visit_eye'
    | 'diagnostic'
    | 'minor_procedure'
    | 'telehealth'
    | 'optical_vcode'
    | 'drug_supply'
    | 'mips_quality'
    | 'cat3_emerging';
  uiGroup: CptUiGroup;
  equipmentKey?: EquipmentKey;
  globalDays: 0 | 10 | 90;
  annualFrequencyNorm: string;
  maxPerYearTypical?: number;
  lifetimeOnce?: boolean;
  estimatedMedicareFee: number; // Illustrative national non-facility estimate ($)
  supportedFamilies: FamilyId[];
  typicalModifiers: string[];
  bilateral: boolean; // True if paid as a single bilateral unit rather than RT/LT
  clinicalRationale: string;
  auditNote?: string;
  stateScopeRestricted?: boolean;
  nonCoveredMedicare?: boolean;
  isMipsQuality?: boolean;
}

export type TimelineWindowId =
  | 'today'
  | '24_72_hr'
  | 'week_2_4'
  | 'month_3'
  | 'month_6'
  | 'month_9'
  | 'month_12';

export interface ModeProcedureSpec {
  cpt: string;
  window: TimelineWindowId;
  note: string;
  optionalIfDeferred?: boolean;
}

export interface ClinicalFamilyRule {
  id: FamilyId;
  label: string;
  shortTag: string;
  color: string; // Tailwind badge token
  mdmProblemTier: 'self_limited' | 'low' | 'moderate' | 'high';
  acute: boolean;
  requiresUrgentReferral?: boolean;
  urgentReferralNote?: string;
  ppgSource: string;
  protocols: Record<
    CareMode,
    {
      procedures: ModeProcedureSpec[];
      followUpWindows: TimelineWindowId[];
      guidanceSummary: string;
    }
  >;
}

export type FlagSeverity = 'critical' | 'warning' | 'financial' | 'audit' | 'info' | 'scope';

export type FlagCategory =
  | 'missing_dx'
  | 'modifier_global'
  | 'financial_loss'
  | 'ppg_audit'
  | 'scope_notice';

export interface NcciFlag {
  id: string;
  category: FlagCategory;
  severity: FlagSeverity;
  title: string;
  message: string;
  affectedCodes: string[];
  estimatedLossUsd?: number;
  deferrableCode?: string;
  deferTargetWindow?: TimelineWindowId;
  recommendedAction?: string;
}

export interface PlannedProcedure {
  cpt: string;
  shortName: string;
  category: CptCodeDef['category'];
  modifiers: string[];
  linkedIcd10: string[];
  rationale: string;
  estimatedFee: number;
  globalDays: 0 | 10 | 90;
  missingEquipment?: boolean;
  deferredFromConflict?: boolean;
  window: TimelineWindowId;
}

export interface VisitCodeRecommendation {
  code: string;
  codeType: 'E/M' | 'Eye Visit';
  modifiers: string[];
  mdmLevel: 'Straightforward' | 'Low' | 'Moderate' | 'High';
  mdmProblems: string;
  mdmData: string;
  mdmRisk: string;
  rationale: string;
  estimatedFee: number;
  alternativeCode: string;
  alternativeNote: string;
}

export interface PayerGuidance {
  planLabel: string;
  headline: string;
  summary: string;
  severity: 'info' | 'warning' | 'highlight';
  actionItems: string[];
}

export interface LaserStrategyTip {
  code: string;
  title: string;
  splitTotal: number;
  sameDayTotal: number;
  gainUsd: number;
  summary: string;
}

export interface ReturnVisitImpact {
  requestedLabel: string;
  status: 'optimal' | 'caution' | 'conflict';
  headline: string;
  message: string;
  recommendedWindow?: TimelineWindowId;
}

export interface VisitPlan {
  mode: CareMode;
  visitCode: VisitCodeRecommendation;
  todayProcedures: PlannedProcedure[];
  skippedForEquipment: Array<{ cpt: string; shortName: string; equipmentLabel: string }>;
  clinicalAlerts: Array<{ title: string; message: string; severity: 'urgent' | 'caution' }>;
  payerGuidance: PayerGuidance;
  laserStrategyTip: LaserStrategyTip | null;
  returnVisitImpact: ReturnVisitImpact | null;
  estimatedTodayTotal: number;
}

export interface ProcedureCheckResult {
  selectedCodes: string[];
  visitModifiers: string[];
  perCodeModifiers: Record<string, string[]>;
  perCodeLinkedDx: Record<string, string[]>;
  flags: NcciFlag[];
  estimatedGrossToday: number;
  estimatedNetToday: number;
  estimatedWriteOffRisk: number;
  isClean: boolean;
}

export interface TimelineMilestone {
  id: TimelineWindowId;
  label: string;
  timeframeSubtitle: string;
  diagnoses: Array<{ code: string; shortLabel: string; familyId: FamilyId }>;
  procedures: PlannedProcedure[];
  notes: string[];
  ncciConflicts: string[];
  isNcciSafe: boolean;
}

export interface ClinicalPreset {
  id: string;
  label: string;
  subtitle: string;
  codes: string[];
}
