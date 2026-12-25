import type {
  ClinicalFamilyRule,
  ClinicalPreset,
  FamilyId,
  TimelineWindowId,
} from '@/types/clinical';

export const TIMELINE_WINDOW_META: Record<
  TimelineWindowId,
  { label: string; subtitle: string; order: number }
> = {
  today: { label: 'Today (Day 0)', subtitle: 'Initial / Acute Visit', order: 0 },
  '24_72_hr': { label: '24–72 Hours', subtitle: 'Acute Safety Recheck', order: 1 },
  week_2_4: {
    label: 'Week 2–4',
    subtitle: 'Deferred NCCI-Safe Diagnostics & Post-Heal Check',
    order: 2,
  },
  month_3: { label: 'Month 3', subtitle: 'Quarterly Chronic Disease Review', order: 3 },
  month_6: { label: 'Month 6', subtitle: 'Semi-Annual Imaging / IOP / Retina Check', order: 4 },
  month_9: { label: 'Month 9', subtitle: 'High-Risk Stability Check', order: 5 },
  month_12: { label: 'Month 12', subtitle: 'Annual Comprehensive PPG Renewal', order: 6 },
};

export const CLINICAL_FAMILY_RULES: Record<FamilyId, ClinicalFamilyRule> = {
  corneal_abrasion_trauma: {
    id: 'corneal_abrasion_trauma',
    label: 'Corneal Abrasion & Trauma',
    shortTag: 'Abrasion / Trauma',
    color: 'bg-rose-100 text-rose-800 border-rose-200',
    mdmProblemTier: 'moderate',
    acute: true,
    ppgSource: 'AAO Corneal Abrasion / AOA Anterior Segment PPG',
    protocols: {
      minimal: {
        procedures: [
          { cpt: '92071', window: 'today', note: 'Bandage contact lens for acute corneal protection & pain control.' },
        ],
        followUpWindows: ['24_72_hr'],
        guidanceSummary: 'Topical antibiotic prophylaxis, BCL if large/painful, and mandatory 24–72 hr re-epithelialization check.',
      },
      medium: {
        procedures: [
          { cpt: '92071', window: 'today', note: 'BCL fitting for moderate-to-large corneal abrasion; pair with topical FQ coverage.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4'],
        guidanceSummary: 'Acute protection today, 24–72 hr healing check, and Week 2–4 confirmation of clear cornea without RCE.',
      },
      maximal: {
        procedures: [
          { cpt: '92071', window: 'today', note: 'BCL fitting for epithelial stabilization.' },
          { cpt: '92285', window: 'today', note: 'External slit-lamp photo documenting baseline defect size/location.' },
          { cpt: '92025', window: 'week_2_4', note: 'Post-healing topography if central scar/irregular astigmatism suspected.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4'],
        guidanceSummary: 'BCL + baseline photo documentation today; recheck at 24–72 hrs and confirm surface stability at Week 2–4.',
      },
    },
  },

  corneal_foreign_body: {
    id: 'corneal_foreign_body',
    label: 'Corneal Foreign Body',
    shortTag: 'Foreign Body',
    color: 'bg-rose-100 text-rose-800 border-rose-200',
    mdmProblemTier: 'moderate',
    acute: true,
    ppgSource: 'AAO Corneal Trauma PPG',
    protocols: {
      minimal: {
        procedures: [{ cpt: '65222', window: 'today', note: 'Slit-lamp removal of corneal foreign body.' }],
        followUpWindows: ['24_72_hr'],
        guidanceSummary: 'Remove FB, start topical antibiotic, verify rust ring clearance at 24–72 hrs.',
      },
      medium: {
        procedures: [
          { cpt: '65222', window: 'today', note: 'Slit-lamp corneal FB removal.' },
          { cpt: '92071', window: 'today', note: 'BCL if large epithelial defect remains post-removal.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4'],
        guidanceSummary: 'Slit-lamp removal + antibiotic coverage; confirm healed epithelium & no infiltrate at 24–72 hrs.',
      },
      maximal: {
        procedures: [
          { cpt: '65222', window: 'today', note: 'Slit-lamp corneal FB removal.' },
          { cpt: '92071', window: 'today', note: 'BCL for epithelial protection.' },
          { cpt: '92285', window: 'today', note: 'External photo documenting FB location pre/post removal.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4'],
        guidanceSummary: 'Documented removal + BCL + healing check at 24–72 hrs and Week 2–4.',
      },
    },
  },

  diabetic_retinopathy_pdr: {
    id: 'diabetic_retinopathy_pdr',
    label: 'Proliferative Diabetic Retinopathy (PDR)',
    shortTag: 'PDR',
    color: 'bg-red-100 text-red-900 border-red-300',
    mdmProblemTier: 'high',
    acute: true,
    requiresUrgentReferral: true,
    urgentReferralNote:
      'Urgent retina specialist referral recommended for active PDR (consider anti-VEGF / PRP evaluation). Verify neovascularization of iris/angle.',
    ppgSource: 'AAO Diabetic Retinopathy PPP / AOA Diabetes Guideline',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Prompt retina specialist referral + HbA1c/BP coordination; quarterly monitoring.',
      },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina to rule out concurrent center-involving diabetic macular edema.' },
          { cpt: '92250', window: 'week_2_4', note: 'Baseline/serial widefield Optos fundus photo (staggered to avoid NCCI bundling with 92134).' },
          { cpt: '92134', window: 'month_6', note: 'Repeat macular OCT for DR/DME monitoring.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'OCT Retina today + urgent retina referral; stagger widefield fundus photo to Week 2–4; q3–4 mo co-management.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'Baseline macular OCT assessing subclinical/overt DME.' },
          { cpt: '92250', window: 'week_2_4', note: 'Widefield Optos fundus photo documenting NVD/NVE (staggered off Day 0 for NCCI safety).' },
          { cpt: '92134', window: 'month_3', note: 'Quarterly OCT Retina to monitor macular status post-referral.' },
          { cpt: '92250', window: 'month_9', note: 'Serial widefield fundus photo documenting PDR regression/progression.' },
          { cpt: '92134', window: 'month_12', note: 'Annual OCT Retina renewal.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Full NCCI-staggered PDR diagnostic cadence with urgent retina co-management and q3 mo surveillance.',
      },
    },
  },

  diabetic_retinopathy_npdr: {
    id: 'diabetic_retinopathy_npdr',
    label: 'Nonproliferative Diabetic Retinopathy',
    shortTag: 'NPDR',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Diabetic Retinopathy PPP',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Dilated exam every 6–12 months based on severity; coordinate HbA1c with PCP.',
      },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina to evaluate macular thickness.' },
          { cpt: '92250', window: 'month_6', note: 'Serial fundus photo tracking microaneurysms/hemorrhages.' },
        ],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Annual/semi-annual DFE with macular OCT and staggered fundus photography.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina for DME screening.' },
          { cpt: '92250', window: 'week_2_4', note: 'Baseline widefield fundus photo (NCCI-staggered).' },
          { cpt: '92134', window: 'month_6', note: 'Repeat macular OCT.' },
          { cpt: '92250', window: 'month_12', note: 'Annual comparative fundus photography.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Comprehensive staggered NPDR imaging over 12 months with PCP letter.',
      },
    },
  },

  diabetic_macular_edema: {
    id: 'diabetic_macular_edema',
    label: 'Diabetic Macular Edema (DME)',
    shortTag: 'DME',
    color: 'bg-red-100 text-red-900 border-red-300',
    mdmProblemTier: 'high',
    acute: true,
    requiresUrgentReferral: true,
    urgentReferralNote: 'Refer to retina specialist promptly for DME management (anti-VEGF / laser evaluation).',
    ppgSource: 'AAO Diabetic Retinopathy PPP',
    protocols: {
      minimal: {
        procedures: [{ cpt: '92134', window: 'today', note: 'Macular OCT confirming edema severity.' }],
        followUpWindows: ['month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'OCT confirmation + retina referral; monitor every 1–3 months.',
      },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'Baseline OCT Retina for DME quantification.' },
          { cpt: '92134', window: 'month_3', note: 'Follow-up OCT Retina tracking response.' },
          { cpt: '92250', window: 'month_6', note: 'Comparative fundus photo.' },
        ],
        followUpWindows: ['month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Serial macular OCT every 3 months alongside retina specialist co-management.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'Macular OCT.' },
          { cpt: '92250', window: 'week_2_4', note: 'Baseline fundus photo (staggered).' },
          { cpt: '92134', window: 'month_3', note: 'Repeat OCT Retina.' },
          { cpt: '92134', window: 'month_6', note: 'Semi-annual OCT Retina.' },
          { cpt: '92134', window: 'month_9', note: 'Q3 OCT Retina.' },
          { cpt: '92134', window: 'month_12', note: 'Annual OCT Retina.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Quarterly OCT surveillance + staggered baseline photography.',
      },
    },
  },

  glaucoma_poag: {
    id: 'glaucoma_poag',
    label: 'Primary Open-Angle Glaucoma (POAG)',
    shortTag: 'POAG',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Primary Open-Angle Glaucoma PPP / AOA Glaucoma Guideline',
    protocols: {
      minimal: {
        procedures: [{ cpt: '92020', window: 'today', note: 'Verify open anterior chamber angle.' }],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'IOP check + adherence review every 6 months; baseline gonioscopy.',
      },
      medium: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Gonioscopy documenting open angle status & ruling out neovascularization.' },
          { cpt: '92133', window: 'week_2_4', note: 'OCT Optic Nerve / RNFL (staggered to Week 2–4 if 92134 Retina OCT is done today).' },
          { cpt: '92083', window: 'month_3', note: 'Extended Visual Field (24-2) establishing/monitoring functional stability.' },
          { cpt: '92083', window: 'month_12', note: 'Annual extended Visual Field.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'IOP/adherence q3–6 mo, annual gonioscopy, staggered OCT ONH + 1–2x/yr threshold VF.',
      },
      maximal: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Gonioscopy confirming angle anatomy & ruling out NVA.' },
          { cpt: '76514', window: 'today', note: 'Baseline corneal pachymetry (once per lifetime per eye) for IOP risk adjustment.' },
          { cpt: '92145', window: 'today', note: 'Corneal hysteresis (ORA) biomechanical glaucoma risk assessment (check MAC coverage).' },
          { cpt: '92083', window: 'month_3', note: 'Extended Visual Field (24-2).' },
          { cpt: '92133', window: 'month_6', note: 'OCT Optic Nerve (RNFL/GCC) staggered safely away from Day 0 92134 & Week 2–4 92250.' },
          { cpt: '92083', window: 'month_12', note: 'Annual repeat Visual Field (24-2).' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Full glaucoma structural & functional workup staggered cleanly across 12 months with zero NCCI collisions.',
      },
    },
  },

  glaucoma_angle_closure: {
    id: 'glaucoma_angle_closure',
    label: 'Angle-Closure Glaucoma',
    shortTag: 'Angle Closure',
    color: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    mdmProblemTier: 'high',
    acute: true,
    ppgSource: 'AAO Primary Angle-Closure PPP',
    protocols: {
      minimal: {
        procedures: [{ cpt: '92020', window: 'today', note: 'Gonioscopy required to grade angle closure/PAS.' }],
        followUpWindows: ['24_72_hr', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Urgent IOP control + gonioscopy; coordinate laser iridotomy if acute/primary angle closure.',
      },
      medium: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Indentation gonioscopy grading all 4 quadrants.' },
          { cpt: '92132', window: 'today', note: 'Anterior segment OCT quantifying iridocorneal angle.' },
          { cpt: '92133', window: 'week_2_4', note: 'OCT Optic Nerve post-IOP stabilization.' },
          { cpt: '92083', window: 'month_3', note: 'Extended Visual Field.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Gonioscopy + AS-OCT today; staggered ONH OCT and VF after acute pressure stabilized.',
      },
      maximal: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Indentation gonioscopy.' },
          { cpt: '92132', window: 'today', note: 'Anterior segment OCT.' },
          { cpt: '76514', window: 'week_2_4', note: 'Baseline corneal pachymetry.' },
          { cpt: '92133', window: 'week_2_4', note: 'OCT Optic Nerve.' },
          { cpt: '92083', window: 'month_3', note: 'Extended Visual Field.' },
          { cpt: '92133', window: 'month_9', note: 'Repeat OCT Optic Nerve.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Complete angle-closure imaging and structural/functional monitoring staggered across 12 months.',
      },
    },
  },

  glaucoma_suspect: {
    id: 'glaucoma_suspect',
    label: 'Glaucoma Suspect / Ocular HTN',
    shortTag: 'Glaucoma Suspect',
    color: 'bg-violet-100 text-violet-800 border-violet-200',
    mdmProblemTier: 'low',
    acute: false,
    ppgSource: 'AAO Primary Open-Angle Glaucoma Suspect PPP',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_12'],
        guidanceSummary: 'Annual IOP, optic disc exam, and risk reassessment.',
      },
      medium: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Baseline gonioscopy.' },
          { cpt: '92133', window: 'week_2_4', note: 'Baseline OCT RNFL/GCC (staggered if retinal OCT performed today).' },
          { cpt: '92083', window: 'month_6', note: 'Baseline extended Visual Field.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Baseline angle, structure (OCT), and function (VF) with 6–12 mo review.',
      },
      maximal: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Baseline gonioscopy.' },
          { cpt: '76514', window: 'today', note: 'Baseline corneal pachymetry (1x lifetime).' },
          { cpt: '92145', window: 'today', note: 'Corneal hysteresis risk stratification.' },
          { cpt: '92133', window: 'week_2_4', note: 'Baseline OCT Optic Nerve.' },
          { cpt: '92083', window: 'month_6', note: 'Extended Visual Field.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Complete baseline risk workup with pachymetry, hysteresis, OCT ONH, and VF.',
      },
    },
  },

  dry_eye_osd: {
    id: 'dry_eye_osd',
    label: 'Dry Eye Syndrome / OSD',
    shortTag: 'DES / OSD',
    color: 'bg-sky-100 text-sky-800 border-sky-200',
    mdmProblemTier: 'low',
    acute: false,
    ppgSource: 'AAO Dry Eye Syndrome PPP / TFOS DEWS II',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_6'],
        guidanceSummary: 'Preservative-free artificial tears, warm compresses, lid hygiene; reassess at 6 mo.',
      },
      medium: {
        procedures: [
          { cpt: '83861', window: 'today', note: 'Tear osmolarity baseline to confirm evaporative/aqueous-deficient OSD (CLIA waiver).' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Targeted tear film therapy + objective baseline osmolarity. Defer punctal plugs until acute corneal issues resolve and conservative therapy fails.',
      },
      maximal: {
        procedures: [
          { cpt: '83861', window: 'today', note: 'Tear osmolarity (requires CLIA -QW).' },
          { cpt: '83516', window: 'today', note: 'MMP-9 inflammatory biomarker (requires CLIA -QW).' },
          { cpt: '68761', window: 'month_3', note: 'Punctal plug consideration ONLY after active corneal healing & documented conservative therapy failure (10-day global).' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Objective OSD biomarkers today; defer punctal occlusion (68761) until Month 3 post-acute healing & documented trial of tears.',
      },
    },
  },

  amd_wet: {
    id: 'amd_wet',
    label: 'Exudative (Wet) AMD',
    shortTag: 'Wet AMD',
    color: 'bg-red-100 text-red-900 border-red-300',
    mdmProblemTier: 'high',
    acute: true,
    requiresUrgentReferral: true,
    urgentReferralNote: 'Urgent retina specialist referral for anti-VEGF evaluation in exudative AMD.',
    ppgSource: 'AAO Age-Related Macular Degeneration PPP',
    protocols: {
      minimal: {
        procedures: [{ cpt: '92134', window: 'today', note: 'OCT Retina confirming fluid.' }],
        followUpWindows: ['month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Prompt retina referral + Amsler grid monitoring.',
      },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina quantifying SRF/IRF.' },
          { cpt: '92250', window: 'week_2_4', note: 'Fundus photo (staggered).' },
          { cpt: '92134', window: 'month_3', note: 'Repeat OCT Retina.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Quarterly OCT co-management with retina specialist.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'Macular OCT.' },
          { cpt: '92250', window: 'week_2_4', note: 'Baseline fundus photo (staggered).' },
          { cpt: '92134', window: 'month_3', note: 'OCT Retina.' },
          { cpt: '92134', window: 'month_6', note: 'OCT Retina.' },
          { cpt: '92134', window: 'month_9', note: 'OCT Retina.' },
          { cpt: '92134', window: 'month_12', note: 'OCT Retina.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Full quarterly macular OCT monitoring + staggered photography.',
      },
    },
  },

  amd_dry: {
    id: 'amd_dry',
    label: 'Nonexudative (Dry) AMD',
    shortTag: 'Dry AMD',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Age-Related Macular Degeneration PPP',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_12'],
        guidanceSummary: 'AREDS2 counseling (if intermediate+), Amsler grid, annual DFE.',
      },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina screening for subretinal fluid / progression.' },
          { cpt: '92250', window: 'month_6', note: 'Baseline/serial fundus photo tracking drusen/GA.' },
        ],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Semi-annual/annual DFE with macular OCT and staggered fundus photo.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina.' },
          { cpt: '92250', window: 'week_2_4', note: 'Fundus photo (staggered).' },
          { cpt: '92134', window: 'month_6', note: 'Repeat OCT Retina.' },
          { cpt: '92134', window: 'month_12', note: 'Annual OCT Retina.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Biannual macular OCT + comparative fundus photography.',
      },
    },
  },

  cataract: {
    id: 'cataract',
    label: 'Cataract & Lens Disorders',
    shortTag: 'Cataract',
    color: 'bg-slate-100 text-slate-800 border-slate-200',
    mdmProblemTier: 'low',
    acute: false,
    ppgSource: 'AAO Cataract in the Adult Eye PPP',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Annual glare/visual acuity check.' },
      medium: { procedures: [], followUpWindows: ['month_6', 'month_12'], guidanceSummary: 'Monitor ADL impact; refer for surgery when functionally significant.' },
      maximal: { procedures: [], followUpWindows: ['month_6', 'month_12'], guidanceSummary: 'Functional disability screening + biometry referral when indicated.' },
    },
  },

  corneal_dystrophy_keratoconus: {
    id: 'corneal_dystrophy_keratoconus',
    label: 'Corneal Dystrophy / Keratoconus',
    shortTag: 'Keratoconus / Dystrophy',
    color: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Corneal Ectasia PPP',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_6', 'month_12'], guidanceSummary: 'Avoid eye rubbing; annual refraction/slit-lamp check.' },
      medium: {
        procedures: [
          { cpt: '92025', window: 'today', note: 'Corneal topography to track ectasia/progression.' },
          { cpt: '92025', window: 'month_6', note: 'Repeat topography.' },
        ],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Semi-annual topography; consider cross-linking referral if progressing.',
      },
      maximal: {
        procedures: [
          { cpt: '92025', window: 'today', note: 'Corneal topography.' },
          { cpt: '92132', window: 'today', note: 'Anterior segment OCT for corneal thickness/scarring.' },
          { cpt: '76514', window: 'week_2_4', note: 'Corneal pachymetry baseline.' },
          { cpt: '92025', window: 'month_6', note: '6-month ectasia monitoring.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Full ectasia surveillance with topography, AS-OCT, and pachymetry.',
      },
    },
  },

  anterior_uveitis: {
    id: 'anterior_uveitis',
    label: 'Anterior Uveitis / Iritis',
    shortTag: 'Uveitis',
    color: 'bg-amber-100 text-amber-900 border-amber-300',
    mdmProblemTier: 'moderate',
    acute: true,
    ppgSource: 'AAO Uveitis Guidelines',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['24_72_hr', 'week_2_4'], guidanceSummary: 'Topical steroid + cycloplegic; close IOP/cell recheck.' },
      medium: {
        procedures: [{ cpt: '92020', window: 'week_2_4', note: 'Gonioscopy checking for PAS after acute inflammation quiets.' }],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3'],
        guidanceSummary: 'Taper steroids based on AC reaction; monitor steroid-response IOP.',
      },
      maximal: {
        procedures: [
          { cpt: '92132', window: 'today', note: 'AS-OCT evaluating anterior chamber angle/keratic precipitates.' },
          { cpt: '92020', window: 'week_2_4', note: 'Post-inflammation gonioscopy.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3'],
        guidanceSummary: 'Tight anterior chamber flare monitoring + steroid-response checks.',
      },
    },
  },

  conjunctivitis_blepharitis: {
    id: 'conjunctivitis_blepharitis',
    label: 'Conjunctivitis / Blepharitis / Lid',
    shortTag: 'Lid / Conj',
    color: 'bg-teal-100 text-teal-800 border-teal-200',
    mdmProblemTier: 'low',
    acute: false,
    ppgSource: 'AAO Blepharitis / Conjunctivitis PPP',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Lid hygiene, warm compresses, or targeted topical therapy.' },
      medium: { procedures: [], followUpWindows: ['week_2_4', 'month_12'], guidanceSummary: 'Reassess resolution at 2–4 weeks if acute or symptomatic.' },
      maximal: {
        procedures: [{ cpt: '83516', window: 'today', note: 'MMP-9 check if chronic ocular surface inflammation present.' }],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Targeted anti-inflammatory lid/conjunctival regimen with follow-up.',
      },
    },
  },

  retinal_detachment_tear_pvd: {
    id: 'retinal_detachment_tear_pvd',
    label: 'Retinal Tear / Detachment / PVD',
    shortTag: 'RD / Tear / PVD',
    color: 'bg-red-100 text-red-900 border-red-300',
    mdmProblemTier: 'high',
    acute: true,
    requiresUrgentReferral: true,
    urgentReferralNote: 'Immediate/urgent retina evaluation required if retinal tear or detachment suspected. Review RD warning signs.',
    ppgSource: 'AAO PVD, Retinal Breaks, and Lattice Degeneration PPP',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['week_2_4'], guidanceSummary: 'Scleral depression/DFE + RD precautions; recheck at 4–6 weeks for PVD.' },
      medium: {
        procedures: [{ cpt: '92250', window: 'today', note: 'Widefield Optos photo documenting peripheral retina.' }],
        followUpWindows: ['week_2_4', 'month_6'],
        guidanceSummary: 'Dilated peripheral exam + RD warning counseling + 4-week recheck.',
      },
      maximal: {
        procedures: [
          { cpt: '92250', window: 'today', note: 'Widefield fundus photo.' },
          { cpt: '92134', window: 'week_2_4', note: 'Macular OCT confirming vitreomacular interface status.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Baseline widefield imaging + staggered macular OCT.',
      },
    },
  },

  retinal_vascular_occlusion: {
    id: 'retinal_vascular_occlusion',
    label: 'Retinal Vascular Occlusion (RVO/RAO)',
    shortTag: 'RVO / RAO',
    color: 'bg-red-100 text-red-900 border-red-300',
    mdmProblemTier: 'high',
    acute: true,
    requiresUrgentReferral: true,
    urgentReferralNote: 'Coordinate urgent systemic cardiovascular/stroke workup (RAO) or retina referral (RVO w/ macular edema).',
    ppgSource: 'AAO Retinal Vein/Artery Occlusion PPP',
    protocols: {
      minimal: { procedures: [{ cpt: '92134', window: 'today', note: 'OCT Retina for macular edema.' }], followUpWindows: ['month_3', 'month_6'], guidanceSummary: 'Refer to retina/PCP for systemic etiology.' },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina.' },
          { cpt: '92020', window: 'today', note: 'Gonioscopy ruling out neovascularization of angle.' },
          { cpt: '92250', window: 'week_2_4', note: 'Fundus photo (staggered).' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Check NVI/NVA monthly initially; manage macular edema with retina specialist.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina.' },
          { cpt: '92020', window: 'today', note: 'Gonioscopy for NVA.' },
          { cpt: '92250', window: 'week_2_4', note: 'Fundus photo (staggered).' },
          { cpt: '92083', window: 'month_3', note: 'Visual field defect quantification.' },
          { cpt: '92134', window: 'month_6', note: 'Repeat OCT Retina.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Full vascular occlusion surveillance staggered cleanly across 12 months.',
      },
    },
  },

  epiretinal_membrane_macular_hole: {
    id: 'epiretinal_membrane_macular_hole',
    label: 'Epiretinal Membrane / Macular Hole',
    shortTag: 'ERM / Mac Hole',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Idiopathic ERM & Macular Hole PPP',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_6', 'month_12'], guidanceSummary: 'Monitor Amsler grid and visual acuity.' },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'Macular OCT assessing foveal contour/traction.' },
          { cpt: '92134', window: 'month_6', note: 'Repeat OCT for stability.' },
        ],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Refer to vitreoretinal surgery if full-thickness hole or symptomatic metamorphopsia.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'Macular OCT.' },
          { cpt: '92250', window: 'week_2_4', note: 'Baseline fundus photo (staggered).' },
          { cpt: '92134', window: 'month_6', note: 'Repeat OCT.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'High-resolution macular OCT tracking with staggered baseline photography.',
      },
    },
  },

  optic_neuropathy: {
    id: 'optic_neuropathy',
    label: 'Optic Neuropathy / Nerve Disorder',
    shortTag: 'Optic Nerve',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    mdmProblemTier: 'high',
    acute: false,
    ppgSource: 'AAO Neuro-Ophthalmology Guidelines',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_3', 'month_6'], guidanceSummary: 'Check RAPD, color vision, and neuro-ophthalmology referral if progressive.' },
      medium: {
        procedures: [
          { cpt: '92133', window: 'week_2_4', note: 'OCT Optic Nerve (staggered if 92134 done today).' },
          { cpt: '92083', window: 'today', note: 'Extended Visual Field assessing optic nerve defect.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'VF + OCT ONH surveillance with systemic/neurologic coordination.',
      },
      maximal: {
        procedures: [
          { cpt: '92083', window: 'today', note: 'Extended Visual Field.' },
          { cpt: '92133', window: 'week_2_4', note: 'OCT Optic Nerve.' },
          { cpt: '92250', window: 'month_3', note: 'Optic disc photo documenting pallor/edema.' },
          { cpt: '92083', window: 'month_6', note: 'Repeat Visual Field.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Comprehensive functional and structural optic nerve monitoring.',
      },
    },
  },

  amblyopia_strabismus: {
    id: 'amblyopia_strabismus',
    label: 'Amblyopia / Strabismus / Binocular',
    shortTag: 'Binocular',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    mdmProblemTier: 'low',
    acute: false,
    ppgSource: 'AAO Amblyopia & Strabismus PPP',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Annual refractive and binocular status exam.' },
      medium: { procedures: [], followUpWindows: ['month_6', 'month_12'], guidanceSummary: 'Cycloplegic refraction & ocular alignment check q6 mo.' },
      maximal: { procedures: [], followUpWindows: ['month_3', 'month_6', 'month_12'], guidanceSummary: 'Close acuity/alignment monitoring with vision therapy/patching as indicated.' },
    },
  },

  refractive_error: {
    id: 'refractive_error',
    label: 'Refractive Error',
    shortTag: 'Refractive',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    mdmProblemTier: 'self_limited',
    acute: false,
    ppgSource: 'AOA Comprehensive Adult Eye Exam Guideline',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Optical correction update as needed.' },
      medium: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Annual refractive and ocular health review.' },
      maximal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Annual refractive exam.' },
    },
  },

  high_risk_medication: {
    id: 'high_risk_medication',
    label: 'High-Risk Medication Monitoring (e.g., Plaquenil)',
    shortTag: 'High-Risk Med',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Hydroxychloroquine Retinopathy Screening Recommendations',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Annual baseline/screening after 5 yrs (or earlier with risk factors).' },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'SD-OCT Macula (screening for photoreceptor/RPE changes).' },
          { cpt: '92083', window: 'today', note: '10-2 Visual Field screening.' },
        ],
        followUpWindows: ['month_12'],
        guidanceSummary: 'Annual 10-2 VF + SD-OCT Macula per AAO Plaquenil protocol.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'SD-OCT Macula.' },
          { cpt: '92083', window: 'today', note: '10-2 Visual Field.' },
          { cpt: '92250', window: 'week_2_4', note: 'Fundus photo/autofluorescence (staggered).' },
        ],
        followUpWindows: ['week_2_4', 'month_12'],
        guidanceSummary: 'Complete annual toxicity screening staggered cleanly.',
      },
    },
  },

  general_anterior_segment: {
    id: 'general_anterior_segment',
    label: 'Anterior Segment / Cornea / Orbit',
    shortTag: 'Ant. Segment',
    color: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    mdmProblemTier: 'low',
    acute: false,
    ppgSource: 'AOA Anterior Segment Care Guidelines',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Monitor anterior segment stability.' },
      medium: { procedures: [], followUpWindows: ['month_6', 'month_12'], guidanceSummary: 'Slit-lamp reassessment at 6–12 months.' },
      maximal: {
        procedures: [{ cpt: '92285', window: 'today', note: 'External photo baseline.' }],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Photographic tracking with 6–12 month review.',
      },
    },
  },

  general_posterior_segment: {
    id: 'general_posterior_segment',
    label: 'Posterior Segment / Choroid / Retina',
    shortTag: 'Post. Segment',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Posterior Segment Guidelines',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Annual dilated fundus exam.' },
      medium: {
        procedures: [{ cpt: '92250', window: 'week_2_4', note: 'Baseline/serial fundus photo (staggered from OCT).' }],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Dilated exam + photographic documentation.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina.' },
          { cpt: '92250', window: 'week_2_4', note: 'Fundus photo (staggered).' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Structural retinal imaging + widefield baseline staggered cleanly.',
      },
    },
  },

  routine_exam_other: {
    id: 'routine_exam_other',
    label: 'Routine / Status / Other Eye Codes',
    shortTag: 'Routine / Status',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    mdmProblemTier: 'self_limited',
    acute: false,
    ppgSource: 'AOA Comprehensive Adult Eye & Vision Exam Guideline',
    protocols: {
      minimal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Standard annual wellness eye exam.' },
      medium: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Standard annual exam.' },
      maximal: { procedures: [], followUpWindows: ['month_12'], guidanceSummary: 'Comprehensive annual preventive care.' },
    },
  },

  low_vision_blindness: {
    id: 'low_vision_blindness',
    label: 'Low Vision & Blindness (H54)',
    shortTag: 'Low Vision',
    color: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Vision Rehabilitation PPP / AOA Low Vision Care Guideline',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_12'],
        guidanceSummary: 'Low vision functional assessment, lighting/contrast counseling, and community rehab referral.',
      },
      medium: {
        procedures: [
          { cpt: '92083', window: 'today', note: 'Extended/Goldmann visual field quantifying functional constriction for low vision rehab.' },
          { cpt: '92354', window: 'week_2_4', note: 'Low vision spectacle-mounted optical aid evaluation (if indicated).' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Goal-directed optical/electronic magnification evaluation, eccentric viewing training, and rehab coordination.',
      },
      maximal: {
        procedures: [
          { cpt: '92083', window: 'today', note: 'Functional Goldmann/HVF perimetry.' },
          { cpt: '92283', window: 'today', note: 'Extended color vision testing for contrast/filter optimization.' },
          { cpt: '92355', window: 'week_2_4', note: 'Telescopic/bioptic low vision aid fitting evaluation.' },
          { cpt: '92273', window: 'month_6', note: 'Full-field ERG if underlying retinal dystrophy etiology unconfirmed.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Comprehensive low vision rehabilitation, device training (V2600/V2610/V2615), and annual visual function review.',
      },
    },
  },

  hereditary_retinal_dystrophy: {
    id: 'hereditary_retinal_dystrophy',
    label: 'Hereditary Retinal Dystrophy (H35.5x)',
    shortTag: 'Hered. Dystrophy',
    color: 'bg-purple-100 text-purple-900 border-purple-300',
    mdmProblemTier: 'high',
    acute: false,
    ppgSource: 'AAO Inherited Retinal Diseases Guidelines',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_12'],
        guidanceSummary: 'Baseline DFE, genetic counseling referral discussion, and low vision support screening.',
      },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'OCT Retina screening for cystoid macular edema (common in RP) & photoreceptor ellipsoid zone.' },
          { cpt: '92250', window: 'week_2_4', note: 'Widefield Optos fundus photo documenting bone spicules/flecks (staggered off Day 0).' },
          { cpt: '92083', window: 'month_6', note: 'Visual field monitoring peripheral constriction / scotoma progression.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Annual OCT + VF + staggered widefield photography; consider IRD specialist & genetic testing referral.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'SD-OCT Macula.' },
          { cpt: '92201', window: 'today', note: 'Extended ophthalmoscopy drawing documenting peripheral dystrophy pattern.' },
          { cpt: '92250', window: 'week_2_4', note: 'Widefield Optos/FAF fundus photo.' },
          { cpt: '92273', window: 'month_3', note: 'Full-field ERG confirming rod/cone functional loss.' },
          { cpt: '92083', window: 'month_6', note: 'Visual field progression mapping.' },
          { cpt: '92274', window: 'month_9', note: 'Multifocal ERG assessing central macular cones.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_9', 'month_12'],
        guidanceSummary: 'Full electrophysiology (ffERG/mfERG), OCT, VF, and widefield imaging staggered cleanly over 12 months.',
      },
    },
  },

  ocular_oncology_nevus_chrpe: {
    id: 'ocular_oncology_nevus_chrpe',
    label: 'Choroidal Nevus / CHRPE / Ocular Neoplasm',
    shortTag: 'Nevus / CHRPE',
    color: 'bg-amber-100 text-amber-900 border-amber-300',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Ocular Oncology / Choroidal Nevus Monitoring Guidelines',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Document To Find Small Ocular Melanoma risk factors (TFSOM-DIM); monitor every 6–12 mo.',
      },
      medium: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'EDI-OCT assessing lesion thickness, subretinal fluid & overlying RPE changes.' },
          { cpt: '92250', window: 'week_2_4', note: 'Color fundus photo documenting lesion margins & basal diameter (staggered off Day 0).' },
          { cpt: '76512', window: 'month_6', note: 'B-scan ultrasound confirming flat vs elevated lesion height & internal reflectivity.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Serial photo + EDI-OCT + B-scan for suspicious nevi; refer urgently to ocular oncology if melanoma features present.',
      },
      maximal: {
        procedures: [
          { cpt: '92134', window: 'today', note: 'EDI-OCT Macula/Lesion.' },
          { cpt: '92201', window: 'today', note: 'Extended ophthalmoscopy drawing with clock-hour & disc-diameter measurements.' },
          { cpt: '92250', window: 'week_2_4', note: 'Widefield Optos photo.' },
          { cpt: '76510', window: 'month_6', note: 'B-scan + quantitative A-scan ultrasound for acoustic reflectivity.' },
          { cpt: '92250', window: 'month_12', note: 'Annual comparative lesion photography.' },
        ],
        followUpWindows: ['week_2_4', 'month_6', 'month_12'],
        guidanceSummary: 'Complete multimodal ocular oncology surveillance (CHRPE/nevus) staggered cleanly over 12 months.',
      },
    },
  },

  ocular_infection_herpes: {
    id: 'ocular_infection_herpes',
    label: 'Ocular Infections (HSV / HZO / EKC / Toxo)',
    shortTag: 'Ocular Infection',
    color: 'bg-rose-100 text-rose-900 border-rose-300',
    mdmProblemTier: 'moderate',
    acute: true,
    ppgSource: 'AAO HSV Keratitis / Herpes Zoster / Conjunctivitis PPP',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['24_72_hr', 'week_2_4'],
        guidanceSummary: 'Targeted antiviral/antimicrobial therapy (oral/topical); close slit-lamp follow-up for corneal clarity.',
      },
      medium: {
        procedures: [
          { cpt: '92285', window: 'today', note: 'External slit-lamp photo documenting dendrite/infiltrate/vesicles.' },
          { cpt: '92071', window: 'week_2_4', note: 'Consider BCL or neurotrophic protection only if epithelial defect persists.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3'],
        guidanceSummary: 'Aggressive acute control, check corneal sensation & AC reaction, monitor for recurrence.',
      },
      maximal: {
        procedures: [
          { cpt: '92285', window: 'today', note: 'External photo documenting baseline infection.' },
          { cpt: '65430', window: 'today', note: 'Corneal scraping for smear/culture if bacterial ulcer or atypical keratitis.' },
          { cpt: '92132', window: 'week_2_4', note: 'Anterior segment OCT quantifying stromal infiltrate depth.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3', 'month_6'],
        guidanceSummary: 'Documented infectious keratitis/HZO workup with healing checks and recurrence counseling.',
      },
    },
  },

  ocular_burn_orbital_trauma: {
    id: 'ocular_burn_orbital_trauma',
    label: 'Ocular Burn / Orbital / CN Injury',
    shortTag: 'Burn / Orbital',
    color: 'bg-red-100 text-red-900 border-red-300',
    mdmProblemTier: 'high',
    acute: true,
    requiresUrgentReferral: true,
    urgentReferralNote: 'Immediate copious irrigation (chemical burns) or emergent ED/oculoplastics/CT evaluation for orbital blowout or cranial nerve palsy.',
    ppgSource: 'AAO Ocular Trauma & Chemical Injury Guidelines',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['24_72_hr', 'week_2_4'],
        guidanceSummary: 'Acute stabilization, pH neutralization (burns), tetanus/imaging coordination, and close recheck.',
      },
      medium: {
        procedures: [
          { cpt: '92285', window: 'today', note: 'External trauma photo documentation.' },
          { cpt: '92060', window: 'week_2_4', note: 'Sensorimotor exam if diplopia/orbital fracture/CN palsy suspected.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3'],
        guidanceSummary: 'Stabilize surface, monitor IOP, assess ocular motility/diplopia at follow-up.',
      },
      maximal: {
        procedures: [
          { cpt: '92285', window: 'today', note: 'Baseline trauma photo.' },
          { cpt: '65778', window: 'today', note: 'Self-retaining amniotic membrane (Prokera) for Grade II+ chemical/thermal corneal burn.' },
          { cpt: '92060', window: 'week_2_4', note: 'Sensorimotor exam quantifying strabismus/restriction.' },
          { cpt: '92083', window: 'month_3', note: 'Extended VF if optic nerve trauma suspected.' },
        ],
        followUpWindows: ['24_72_hr', 'week_2_4', 'month_3', 'month_6'],
        guidanceSummary: 'Intensive burn/trauma care with amniotic membrane option and motility/VF follow-up.',
      },
    },
  },

  neuro_ophthalmic_systemic: {
    id: 'neuro_ophthalmic_systemic',
    label: 'Neuro-Ophthalmic / Thyroid Eye / Systemic',
    shortTag: 'Neuro / TED',
    color: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    mdmProblemTier: 'high',
    acute: false,
    ppgSource: 'AAO Neuro-Ophthalmology / Thyroid Eye Disease Guidelines',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['week_2_4', 'month_3', 'month_6'],
        guidanceSummary: 'Pupils, motility, optic disc check, and prompt PCP/neurology/endocrinology coordination.',
      },
      medium: {
        procedures: [
          { cpt: '92083', window: 'today', note: 'Extended visual field screening for neurologic/chiasmal/TED defects.' },
          { cpt: '92133', window: 'week_2_4', note: 'OCT RNFL/GCC monitoring optic nerve compression or papilledema.' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Staggered VF + OCT ONH + sensorimotor exam alongside systemic/imaging workup.',
      },
      maximal: {
        procedures: [
          { cpt: '92083', window: 'today', note: 'Extended visual field.' },
          { cpt: '92060', window: 'today', note: 'Sensorimotor exam quantifying diplopia/TED restriction.' },
          { cpt: '92133', window: 'week_2_4', note: 'OCT Optic Nerve (RNFL/GCC).' },
          { cpt: '95930', window: 'month_6', note: 'VEP assessing optic nerve conduction (non-glaucoma neuro indication).' },
        ],
        followUpWindows: ['week_2_4', 'month_3', 'month_6', 'month_12'],
        guidanceSummary: 'Comprehensive neuro-ophthalmic functional/structural testing staggered across 12 months.',
      },
    },
  },

  congenital_ocular_anomaly: {
    id: 'congenital_ocular_anomaly',
    label: 'Congenital Ocular Malformations (Q10–Q15)',
    shortTag: 'Congenital Eye',
    color: 'bg-teal-100 text-teal-900 border-teal-300',
    mdmProblemTier: 'moderate',
    acute: false,
    ppgSource: 'AAO Pediatric Ophthalmology / Congenital Eye Guidelines',
    protocols: {
      minimal: {
        procedures: [],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Monitor visual development, amblyopia risk, and structural stability.',
      },
      medium: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Angle evaluation if anterior segment dysgenesis/congenital glaucoma risk.' },
          { cpt: '92025', window: 'month_6', note: 'Corneal topography for congenital corneal shape anomaly.' },
        ],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Periodic pediatric/subspecialty co-management with amblyopia screening.',
      },
      maximal: {
        procedures: [
          { cpt: '92020', window: 'today', note: 'Gonioscopy.' },
          { cpt: '76514', window: 'today', note: 'Corneal pachymetry.' },
          { cpt: '92025', window: 'month_6', note: 'Corneal topography.' },
        ],
        followUpWindows: ['month_6', 'month_12'],
        guidanceSummary: 'Comprehensive congenital structure monitoring across 12 months.',
      },
    },
  },
};

export const CLINICAL_SHORTHAND_ALIASES: Record<string, string[]> = {
  poag: ['primary open-angle glaucoma', 'H40.11'],
  pdr: ['proliferative diabetic retinopathy', 'E11.35', 'E10.35'],
  npdr: ['nonproliferative diabetic retinopathy', 'E11.32', 'E11.33', 'E11.34'],
  dme: ['with macular edema', 'diabetic retinopathy with macular edema'],
  des: ['dry eye syndrome', 'H04.12'],
  osd: ['dry eye syndrome', 'keratoconjunctivitis sicca'],
  amd: ['macular degeneration', 'H35.31', 'H35.32'],
  armd: ['macular degeneration', 'H35.31', 'H35.32'],
  kcn: ['keratoconus', 'H18.6'],
  pvd: ['vitreous degeneration', 'H43.81'],
  'corneal abrasion': ['corneal abrasion', 'S05.01', 'S05.02'],
  abrasion: ['corneal abrasion', 'S05.01', 'S05.02'],
  fb: ['foreign body', 'T15.0'],
  plaquenil: ['Z79.899', 'drug therapy'],
  gonio: ['glaucoma'],
  rvo: ['retinal vein occlusion', 'H34.8'],
  erm: ['puckering of macula', 'H35.37'],
  chrpe: ['Q14.1', 'congenital malformation of retina', 'D31.3'],
  'choroidal nevus': ['D31.3', 'benign neoplasm of', 'choroid'],
  nevus: ['D31.3', 'D31.4', 'D31.0', 'benign neoplasm'],
  melanoma: ['C69.3', 'malignant neoplasm of', 'choroid'],
  rp: ['H35.52', 'pigmentary retinal dystrophy'],
  'retinitis pigmentosa': ['H35.52', 'pigmentary retinal dystrophy'],
  stargardt: ['H35.53', 'H35.50', 'hereditary retinal dystrophy'],
  hereditary: ['H35.5', 'hereditary retinal dystrophy'],
  'low vision': ['H54.2', 'H54.5', 'H54.6', 'low vision'],
  'legal blindness': ['H54.0', 'H54.1', 'blindness'],
  blindness: ['H54.', 'blindness'],
  hzo: ['B02.3', 'zoster'],
  shingles: ['B02.3', 'zoster'],
  hsv: ['B00.5', 'herpesviral'],
  sjogren: ['M35.01', 'sjogren'],
  ted: ['E05.', 'thyrotoxicosis'],
  graves: ['E05.0', 'thyrotoxicosis'],
  'amaurosis fugax': ['G45.3', 'amaurosis fugax'],
  iih: ['G93.2', 'intracranial hypertension'],
  papilledema: ['H47.1', 'G93.2', 'papilledema'],
  prokera: ['S05.0', 'H04.12', 'H16.'],
  burn: ['T26.', 'burn of', 'corrosion of'],
  blowout: ['S02.3', 'orbital floor'],
  rosacea: ['L71.', 'rosacea'],
  lupus: ['M32.', 'lupus'],
  gca: ['M31.6', 'giant cell arteritis'],
  'temporal arteritis': ['M31.6', 'giant cell arteritis'],
  ms: ['G35', 'multiple sclerosis'],
  acanthamoeba: ['B60.1', 'acantham'],
  albinism: ['E70.3', 'albinism'],
  marfan: ['Q87.4', 'marfan'],
  diabetes: ['E11.9', 'E10.9', 'diabetes'],
  htn: ['I10', 'hypertension'],
  hypertension: ['I10', 'hypertension'],
  headache: ['R51', 'G44', 'headache'],
};

export const CLINICAL_PRESETS: ClinicalPreset[] = [
  {
    id: 'complex_multi_disease',
    label: 'Verification Case: Abrasion + PDR + POAG + DES',
    subtitle: 'Corneal abrasion OD · PDR OS · POAG OU · DES OU',
    codes: ['S05.01XA', 'E11.3592', 'H40.1132', 'H04.123'],
  },
  {
    id: 'glaucoma_diabetes',
    label: 'Glaucoma + Diabetic Retina',
    subtitle: 'POAG moderate OU · NPDR mild OU',
    codes: ['H40.1132', 'E11.3293'],
  },
  {
    id: 'dry_eye_bleph',
    label: 'Ocular Surface / Dry Eye',
    subtitle: 'DES OU · Blepharitis right upper',
    codes: ['H04.123', 'H01.001'],
  },
  {
    id: 'wet_amd_cataract',
    label: 'Wet AMD + Cataract',
    subtitle: 'Exudative AMD OD · Age-related cataract OS',
    codes: ['H35.3210', 'H25.12'],
  },
  {
    id: 'ird_low_vision',
    label: 'Retinitis Pigmentosa + Low Vision',
    subtitle: 'RP (H35.52) · Low vision OU (H54.2X11)',
    codes: ['H35.52', 'H54.2X11'],
  },
  {
    id: 'nevus_chrpe',
    label: 'Choroidal Nevus / CHRPE Workup',
    subtitle: 'Choroidal nevus OD (D31.31) · CHRPE (Q14.1)',
    codes: ['D31.31', 'Q14.1'],
  },
];
