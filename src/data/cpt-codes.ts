import type { CptCodeDef, CptUiGroup, EquipmentKey, FamilyId } from '@/types/clinical';

export const EQUIPMENT_LABELS: Record<EquipmentKey, string> = {
  oct: 'OCT (Retina / ONH / AS-OCT)',
  octa: 'OCT Angiography (OCT-A)',
  vf: 'Visual Field (Perimetry)',
  fundus_camera: 'Fundus Camera / Optos',
  pachymeter: 'Pachymeter',
  hysteresis: 'Corneal Hysteresis (ORA)',
  topographer: 'Corneal Topographer',
  tear_osmolarity: 'Tear Osmolarity / MMP-9',
  meibographer: 'Meibography (IR / LipiView)',
  ultrasound: 'B-Scan / A-Scan / UBM',
  biometer: 'Optical Biometer (IOL)',
  electrophysiology: 'ERG / EOG / VEP / Dark Adapt',
  specular: 'Specular Microscope',
  laser_suite: 'In-Office Laser (SLT/LPI/YAG)',
};

export const CPT_UI_GROUP_LABELS: Record<CptUiGroup, string> = {
  office_visits: 'Office Visits & E/M',
  telehealth_snf_home: 'Telehealth / SNF / Home',
  imaging_oct_retina: 'OCT, Fundus & Retinal Imaging',
  glaucoma_vf_ultrasound: 'Glaucoma, VF & Ultrasound',
  anterior_tear_lab: 'Anterior Seg, Tear Lab & VEP',
  minor_procedures_lids: 'Minor Procedures, Lids & Lacrimal',
  laser_surgical: 'Laser & Surgical (Scope-Checked)',
  contact_lens_binocular: 'Contact Lens & Binocular',
  low_vision_prosthetics: 'Low Vision & Prosthetics',
  optical_vcodes: 'Optical Frames & Lenses (V-Codes)',
  drugs_supplies_hcpcs: 'Drugs, Supplies & Routine (J/A/S)',
  mips_quality_cat3: 'MIPS Quality (F) & Cat III (T)',
};

const ALL_RETINA_FAMILIES: FamilyId[] = [
  'diabetic_retinopathy_pdr',
  'diabetic_retinopathy_npdr',
  'diabetic_macular_edema',
  'amd_wet',
  'amd_dry',
  'retinal_detachment_tear_pvd',
  'retinal_vascular_occlusion',
  'epiretinal_membrane_macular_hole',
  'hereditary_retinal_dystrophy',
  'ocular_oncology_nevus_chrpe',
  'general_posterior_segment',
];

const ALL_GLAUCOMA_FAMILIES: FamilyId[] = [
  'glaucoma_poag',
  'glaucoma_angle_closure',
  'glaucoma_suspect',
  'congenital_ocular_anomaly',
];

const ALL_ANTERIOR_FAMILIES: FamilyId[] = [
  'corneal_abrasion_trauma',
  'corneal_foreign_body',
  'corneal_dystrophy_keratoconus',
  'dry_eye_osd',
  'conjunctivitis_blepharitis',
  'anterior_uveitis',
  'ocular_infection_herpes',
  'ocular_burn_orbital_trauma',
  'general_anterior_segment',
];

const OPTICAL_FAMILIES: FamilyId[] = [
  'refractive_error',
  'cataract',
  'amblyopia_strabismus',
  'low_vision_blindness',
  'corneal_dystrophy_keratoconus',
  'routine_exam_other',
];

const LOW_VISION_FAMILIES: FamilyId[] = [
  'low_vision_blindness',
  'hereditary_retinal_dystrophy',
  'amd_wet',
  'amd_dry',
  'glaucoma_poag',
  'optic_neuropathy',
];

const DIABETIC_FAMILIES: FamilyId[] = [
  'diabetic_retinopathy_pdr',
  'diabetic_retinopathy_npdr',
  'diabetic_macular_edema',
];

// Helper factory to define compact, accurate entries across all 292 optometry codes
function def(
  code: string,
  shortName: string,
  category: CptCodeDef['category'],
  uiGroup: CptUiGroup,
  fee: number,
  opts: Partial<CptCodeDef> = {}
): CptCodeDef {
  return {
    code,
    shortName,
    description: opts.description ?? shortName,
    category,
    uiGroup,
    globalDays: opts.globalDays ?? 0,
    annualFrequencyNorm: opts.annualFrequencyNorm ?? 'Per medical necessity / payer policy',
    estimatedMedicareFee: fee,
    supportedFamilies: opts.supportedFamilies ?? [],
    typicalModifiers: opts.typicalModifiers ?? [],
    bilateral: opts.bilateral ?? true,
    clinicalRationale: opts.clinicalRationale ?? shortName,
    equipmentKey: opts.equipmentKey,
    maxPerYearTypical: opts.maxPerYearTypical,
    lifetimeOnce: opts.lifetimeOnce,
    auditNote: opts.auditNote,
    stateScopeRestricted: opts.stateScopeRestricted,
    nonCoveredMedicare: opts.nonCoveredMedicare,
    isMipsQuality: opts.isMipsQuality,
  };
}

const RAW_ENTRIES: CptCodeDef[] = [
  // === CATEGORY III (EMERGING TECHNOLOGY T-CODES) ===
  def('0402T', 'Corneal Collagen Cross-Linking', 'cat3_emerging', 'mips_quality_cat3', 0, {
    description: 'Collagen cross-linking of cornea, including removal of corneal epithelium (if performed)',
    supportedFamilies: ['corneal_dystrophy_keratoconus'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
    auditNote: 'Category III code — verify payer coverage/prior auth & state optometry scope before billing.',
  }),
  def('0507T', 'Near-Infrared Meibography', 'cat3_emerging', 'mips_quality_cat3', 0, {
    description: 'Near-infrared dual imaging (meibography) of meibomian glands, unilateral or bilateral',
    equipmentKey: 'meibographer',
    supportedFamilies: ['dry_eye_osd', 'conjunctivitis_blepharitis'],
    nonCoveredMedicare: true,
    auditNote: 'Category III code — generally patient-pay/non-covered under Medicare; obtain ABN if billed.',
  }),

  // === CATEGORY II MIPS / QUALITY F-CODES ===
  def('2022F', 'Dilated Eye Exam w/ Interp (DM)', 'mips_quality', 'mips_quality_cat3', 0, {
    description: 'Dilated retinal eye exam with interpretation by an ophthalmologist or optometrist (DM)',
    supportedFamilies: DIABETIC_FAMILIES,
    isMipsQuality: true,
    clinicalRationale: 'MIPS quality reporting code for diabetic retinal exam.',
  }),
  def('2023F', 'Dilated Eye Exam — No Retinopathy', 'mips_quality', 'mips_quality_cat3', 0, {
    description: 'Dilated retinal eye exam without evidence of retinopathy',
    supportedFamilies: [...DIABETIC_FAMILIES, 'routine_exam_other'],
    isMipsQuality: true,
  }),
  def('2024F', '7-Field Stereo Photo w/ Interp', 'mips_quality', 'mips_quality_cat3', 0, {
    description: 'Seven standard field stereoscopic retinal photos with interpretation',
    supportedFamilies: DIABETIC_FAMILIES,
    isMipsQuality: true,
  }),
  def('2025F', '7-Field Stereo — No Retinopathy', 'mips_quality', 'mips_quality_cat3', 0, {
    description: 'Seven standard field stereoscopic photos without evidence of retinopathy',
    supportedFamilies: [...DIABETIC_FAMILIES, 'routine_exam_other'],
    isMipsQuality: true,
  }),
  def('2026F', 'Eye Imaging Validated — DM', 'mips_quality', 'mips_quality_cat3', 0, {
    description: 'Eye imaging validated to match diagnosis from 7 standard field stereoscopic photos (DM)',
    supportedFamilies: DIABETIC_FAMILIES,
    isMipsQuality: true,
  }),
  def('2033F', 'Eye Imaging — No Retinopathy', 'mips_quality', 'mips_quality_cat3', 0, {
    description: 'Eye imaging validated to match 7 standard field photos without evidence of retinopathy',
    supportedFamilies: [...DIABETIC_FAMILIES, 'routine_exam_other'],
    isMipsQuality: true,
  }),
  def('3072F', 'Low Risk for Retinopathy (No Exam)', 'mips_quality', 'mips_quality_cat3', 0, {
    description: 'Low risk for retinopathy (no evidence of retinopathy in prior year)',
    supportedFamilies: [...DIABETIC_FAMILIES, 'routine_exam_other'],
    isMipsQuality: true,
  }),

  // === MINOR PROCEDURES, CORNEA, LIDS, LACRIMAL & LASER (65xxx-68xxx) ===
  def('65205', 'Conjunctival FB Removal (Superficial)', 'minor_procedure', 'minor_procedures_lids', 51, {
    description: 'Removal of foreign body, external eye; conjunctival superficial',
    supportedFamilies: ['corneal_foreign_body', 'corneal_abrasion_trauma', 'conjunctivitis_blepharitis'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
  }),
  def('65210', 'Conjunctival FB Removal (Embedded)', 'minor_procedure', 'minor_procedures_lids', 64, {
    description: 'Removal of foreign body, external eye; conjunctival embedded (includes concretions)',
    supportedFamilies: ['corneal_foreign_body', 'conjunctivitis_blepharitis'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
  }),
  def('65220', 'Corneal FB Removal (No Slit Lamp)', 'minor_procedure', 'minor_procedures_lids', 56, {
    description: 'Removal of foreign body, external eye; corneal, without slit lamp',
    supportedFamilies: ['corneal_foreign_body'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
  }),
  def('65222', 'Corneal Foreign Body Removal', 'minor_procedure', 'minor_procedures_lids', 68, {
    description: 'Removal of foreign body, external eye; corneal, with slit lamp',
    supportedFamilies: ['corneal_foreign_body'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    clinicalRationale: 'Slit-lamp removal of embedded corneal foreign body; requires -25 on same-day E/M or 920xx.',
  }),
  def('65430', 'Corneal Scraping (Smear/Culture)', 'minor_procedure', 'minor_procedures_lids', 102, {
    description: 'Scraping of cornea, diagnostic, for smear and/or culture',
    supportedFamilies: ['corneal_abrasion_trauma', 'ocular_infection_herpes', 'general_anterior_segment'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
  }),
  def('65435', 'Removal of Corneal Epithelium', 'minor_procedure', 'minor_procedures_lids', 79, {
    description: 'Removal of corneal epithelium; with or without chemocauterization (abrasion, curettage)',
    supportedFamilies: ['corneal_abrasion_trauma', 'corneal_dystrophy_keratoconus', 'general_anterior_segment'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
    auditNote: 'Confirm state optometric scope of practice for corneal epithelial debridement.',
  }),
  def('65436', 'Corneal Epithelium + Chelating Agent', 'minor_procedure', 'minor_procedures_lids', 354, {
    description: 'Removal of corneal epithelium; with application of chelating agent (e.g., EDTA for band keratopathy)',
    globalDays: 90,
    supportedFamilies: ['corneal_dystrophy_keratoconus', 'general_anterior_segment'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
    auditNote: '90-day global period! Confirm state scope of practice.',
  }),
  def('65778', 'Amniotic Membrane (Self-Retaining)', 'minor_procedure', 'minor_procedures_lids', 1390, {
    description: 'Placement of amniotic membrane on the ocular surface; without sutures (e.g., Prokera)',
    supportedFamilies: ['corneal_abrasion_trauma', 'dry_eye_osd', 'ocular_burn_orbital_trauma', 'ocular_infection_herpes', 'corneal_dystrophy_keratoconus'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    clinicalRationale: 'Cryopreserved self-retaining amniotic membrane for non-healing epithelial defect, severe DES, or burn.',
    auditNote: 'Includes supply in non-facility setting. Do NOT also bill 92071 same-day on the same eye.',
  }),
  def('65779', 'Amniotic Membrane (Single Layer/Suture)', 'minor_procedure', 'minor_procedures_lids', 1120, {
    description: 'Placement of amniotic membrane on the ocular surface; single layer, sutured',
    globalDays: 10,
    supportedFamilies: ['corneal_abrasion_trauma', 'ocular_burn_orbital_trauma', 'general_anterior_segment'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
    auditNote: '10-day global period! Confirm state surgical scope.',
  }),
  def('65800', 'Paracentesis of Anterior Chamber', 'minor_procedure', 'laser_surgical', 120, {
    description: 'Paracentesis of anterior chamber of eye; with diagnostic aspiration of aqueous',
    supportedFamilies: ['anterior_uveitis', 'glaucoma_angle_closure', 'ocular_infection_herpes'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('65855', 'SLT — Laser Trabeculoplasty', 'minor_procedure', 'laser_surgical', 228, {
    description: 'Trabeculoplasty by laser surgery (e.g., SLT/ALT)',
    equipmentKey: 'laser_suite',
    globalDays: 10,
    supportedFamilies: ['glaucoma_poag', 'glaucoma_suspect'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    clinicalRationale: 'Laser lowering of IOP for open-angle glaucoma / ocular hypertension.',
    auditNote: '10-day global period. Separate eyes across visits (Day 0 OD → Day 11+ OS) for 100%+100% = 200% reimbursement & safer IOP tracking.',
    stateScopeRestricted: true,
  }),
  def('66761', 'LPI — Laser Peripheral Iridotomy', 'minor_procedure', 'laser_surgical', 265, {
    description: 'Iridotomy/iridectomy by laser surgery (e.g., for angle-closure glaucoma)',
    equipmentKey: 'laser_suite',
    globalDays: 10,
    supportedFamilies: ['glaucoma_angle_closure'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
    auditNote: '10-day global period. Separate eyes (Day 0 OD → Day 11+ OS) for 200% vs 150% bilateral payment.',
  }),
  def('66821', 'YAG Laser Capsulotomy', 'minor_procedure', 'laser_surgical', 298, {
    description: 'Discission of secondary membranous cataract (YAG laser posterior capsulotomy)',
    equipmentKey: 'laser_suite',
    globalDays: 90,
    supportedFamilies: ['cataract', 'routine_exam_other'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
    auditNote: '90-day global period! Document visual acuity/glare impact from PCO & separate eyes if bilateral.',
  }),
  def('67700', 'Blepharotomy (Drainage of Abscess)', 'minor_procedure', 'minor_procedures_lids', 238, {
    description: 'Blepharotomy, drainage of abscess, eyelid',
    globalDays: 10,
    supportedFamilies: ['conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67710', 'Severing of Tarsorrhaphy', 'minor_procedure', 'minor_procedures_lids', 202, {
    description: 'Severing of tarsorrhaphy',
    globalDays: 10,
    supportedFamilies: ['conjunctivitis_blepharitis', 'general_anterior_segment'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67800', 'Excision of Chalazion (Single)', 'minor_procedure', 'laser_surgical', 115, {
    description: 'Excision of chalazion; single',
    globalDays: 10,
    supportedFamilies: ['conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67801', 'Excision of Chalazion (Multiple, Same Lid)', 'minor_procedure', 'laser_surgical', 148, {
    description: 'Excision of chalazion; multiple, same lid',
    globalDays: 10,
    supportedFamilies: ['conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67805', 'Excision of Chalazion (Multiple, Diff Lids)', 'minor_procedure', 'laser_surgical', 182, {
    description: 'Excision of chalazion; multiple, different lids',
    globalDays: 10,
    supportedFamilies: ['conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67810', 'Incisional Biopsy of Eyelid', 'minor_procedure', 'laser_surgical', 168, {
    description: 'Incisional biopsy of eyelid skin including lid margin',
    globalDays: 0,
    supportedFamilies: ['conjunctivitis_blepharitis', 'ocular_oncology_nevus_chrpe'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67820', 'Epilation (Forceps)', 'minor_procedure', 'minor_procedures_lids', 45, {
    description: 'Correction of trichiasis; epilation, by forceps only',
    supportedFamilies: ['conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    clinicalRationale: 'Manual forceps removal of misdirected eyelashes irritating cornea/conjunctiva.',
  }),
  def('67825', 'Epilation (Non-Forceps/Electrolysis)', 'minor_procedure', 'minor_procedures_lids', 112, {
    description: 'Correction of trichiasis; epilation by other than forceps (e.g., electrosurgery/cryotherapy)',
    globalDays: 10,
    supportedFamilies: ['conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67840', 'Excision of Eyelid Lesion (No Closure)', 'minor_procedure', 'laser_surgical', 245, {
    description: 'Excision of lesion of eyelid (except chalazion) without closure or with simple direct closure',
    globalDays: 10,
    supportedFamilies: ['conjunctivitis_blepharitis', 'ocular_oncology_nevus_chrpe'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('67938', 'Removal of Embedded Eyelid FB', 'minor_procedure', 'minor_procedures_lids', 218, {
    description: 'Removal of embedded foreign body, eyelid',
    globalDays: 10,
    supportedFamilies: ['corneal_foreign_body', 'corneal_abrasion_trauma', 'conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('68200', 'Subconjunctival Injection', 'minor_procedure', 'minor_procedures_lids', 42, {
    description: 'Subconjunctival injection',
    supportedFamilies: ['anterior_uveitis', 'ocular_infection_herpes', 'general_anterior_segment'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('68440', 'Snip Incision of Lacrimal Punctum', 'minor_procedure', 'laser_surgical', 92, {
    description: 'Snip incision of lacrimal punctum',
    globalDays: 10,
    supportedFamilies: ['general_anterior_segment', 'dry_eye_osd'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('68760', 'Closure of Punctum (Thermal/Cautery)', 'minor_procedure', 'minor_procedures_lids', 175, {
    description: 'Closure of the lacrimal punctum; by thermocauterization, ligation, or laser surgery',
    globalDays: 10,
    supportedFamilies: ['dry_eye_osd'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
    auditNote: '10-day global period! Document failed conservative dry eye therapy and check state scope.',
  }),
  def('68761', 'Punctal Plug Insertion', 'minor_procedure', 'minor_procedures_lids', 122, {
    description: 'Closure of the lacrimal punctum; by plug, each',
    globalDays: 10,
    annualFrequencyNorm: 'After failed conservative dry eye therapy',
    supportedFamilies: ['dry_eye_osd'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    clinicalRationale: 'Retains natural tears in moderate-severe dry eye unresponsive to OTC lubricants. 10-day global period.',
    auditNote: '10-day global period! Bill with eyelid modifiers (-E1..-E4). Contraindicated/audit risk during active corneal abrasion.',
  }),
  def('68801', 'Dilation of Lacrimal Punctum', 'minor_procedure', 'minor_procedures_lids', 105, {
    description: 'Dilation of lacrimal punctum, with or without irrigation',
    globalDays: 10,
    supportedFamilies: ['dry_eye_osd', 'general_anterior_segment'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
  }),
  def('68810', 'Probing of Nasolacrimal Duct', 'minor_procedure', 'minor_procedures_lids', 162, {
    description: 'Probing of nasolacrimal duct, with or without irrigation',
    globalDays: 10,
    supportedFamilies: ['general_anterior_segment', 'congenital_ocular_anomaly'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('68840', 'Probing of Lacrimal Canaliculi', 'minor_procedure', 'minor_procedures_lids', 125, {
    description: 'Probing of lacrimal canaliculi, with or without irrigation',
    globalDays: 10,
    supportedFamilies: ['general_anterior_segment', 'dry_eye_osd'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    stateScopeRestricted: true,
  }),
  def('68841', 'Drug-Eluting Implant — Canaliculus', 'minor_procedure', 'minor_procedures_lids', 38, {
    description: 'Insertion of drug-eluting implant, including punctal dilation when performed, into lacrimal canaliculus, each',
    supportedFamilies: ['anterior_uveitis', 'dry_eye_osd', 'conjunctivitis_blepharitis'],
    typicalModifiers: ['-E1', '-E2', '-E3', '-E4'],
    bilateral: false,
    clinicalRationale: 'Sustained-release corticosteroid insert (e.g., Dextenza) for ocular inflammation/itching.',
  }),

  // === OPHTHALMIC ULTRASOUND & BIOMETRY (76510-76519) ===
  def('76510', 'Ophthalmic Ultrasound (B-Scan + A-Scan)', 'diagnostic', 'glaucoma_vf_ultrasound', 86, {
    description: 'Ophthalmic ultrasound, diagnostic; B-scan and quantitative A-scan same session',
    equipmentKey: 'ultrasound',
    supportedFamilies: ['ocular_oncology_nevus_chrpe', 'retinal_detachment_tear_pvd', 'cataract', 'general_posterior_segment'],
  }),
  def('76511', 'Ophthalmic Ultrasound (Quant A-Scan)', 'diagnostic', 'glaucoma_vf_ultrasound', 52, {
    description: 'Ophthalmic ultrasound, diagnostic; quantitative A-scan only',
    equipmentKey: 'ultrasound',
    supportedFamilies: ['ocular_oncology_nevus_chrpe', 'general_posterior_segment'],
  }),
  def('76512', 'Ophthalmic Ultrasound (B-Scan)', 'diagnostic', 'glaucoma_vf_ultrasound', 49, {
    description: 'Ophthalmic ultrasound, diagnostic; B-scan (with or without superimposed A-scan)',
    equipmentKey: 'ultrasound',
    supportedFamilies: ['ocular_oncology_nevus_chrpe', 'retinal_detachment_tear_pvd', 'cataract', 'general_posterior_segment'],
    clinicalRationale: 'Evaluates dense media opacity, choroidal nevus/melanoma height, or suspected retinal detachment.',
  }),
  def('76513', 'Ultrasound Biomicroscopy (UBM)', 'diagnostic', 'glaucoma_vf_ultrasound', 74, {
    description: 'Ophthalmic ultrasound, diagnostic; anterior segment ultrasound, immersion (UBM)',
    equipmentKey: 'ultrasound',
    supportedFamilies: ['glaucoma_angle_closure', 'ocular_oncology_nevus_chrpe', 'anterior_uveitis'],
  }),
  def('76514', 'Corneal Pachymetry', 'diagnostic', 'glaucoma_vf_ultrasound', 14, {
    description: 'Ophthalmic ultrasound, diagnostic; corneal pachymetry, unilateral or bilateral',
    equipmentKey: 'pachymeter',
    annualFrequencyNorm: 'Generally once per lifetime per eye',
    maxPerYearTypical: 1,
    lifetimeOnce: true,
    supportedFamilies: [...ALL_GLAUCOMA_FAMILIES, 'corneal_dystrophy_keratoconus'],
    clinicalRationale: 'Central corneal thickness measurement to adjust IOP risk in glaucoma or evaluate corneal edema.',
    auditNote: 'Typically covered once per lifetime unless corneal surgery or new corneal pathology occurs.',
  }),
  def('76516', 'Ophthalmic Biometry (A-Scan)', 'diagnostic', 'glaucoma_vf_ultrasound', 46, {
    description: 'Ophthalmic biometry by ultrasound echography, A-scan',
    equipmentKey: 'ultrasound',
    supportedFamilies: ['cataract'],
  }),
  def('76519', 'Ophthalmic Biometry + IOL Calc', 'diagnostic', 'glaucoma_vf_ultrasound', 62, {
    description: 'Ophthalmic biometry by ultrasound echography, A-scan; with IOL power calculation',
    equipmentKey: 'ultrasound',
    supportedFamilies: ['cataract'],
  }),

  // === LAB / TEAR FILM (83516, 83861) ===
  def('83516', 'MMP-9 InflammaDry', 'diagnostic', 'anterior_tear_lab', 16, {
    description: 'Immunoassay for analyte other than infectious agent antibody, qualitative (MMP-9)',
    equipmentKey: 'tear_osmolarity',
    annualFrequencyNorm: '1–2x/yr typical (CLIA waiver required)',
    maxPerYearTypical: 2,
    supportedFamilies: ['dry_eye_osd', 'conjunctivitis_blepharitis'],
    typicalModifiers: ['-RT', '-LT', '-QW'],
    bilateral: false,
    auditNote: 'Requires CLIA Certificate of Waiver; append -QW modifier.',
  }),
  def('83861', 'Tear Osmolarity', 'diagnostic', 'anterior_tear_lab', 24, {
    description: 'Microfluidic analysis utilizing an integrated collection and analysis device, tear osmolarity',
    equipmentKey: 'tear_osmolarity',
    annualFrequencyNorm: '1–2x/yr typical (CLIA waiver required)',
    maxPerYearTypical: 2,
    supportedFamilies: ['dry_eye_osd', 'conjunctivitis_blepharitis'],
    typicalModifiers: ['-RT', '-LT', '-QW'],
    bilateral: false,
    auditNote: 'Requires CLIA Certificate of Waiver; append -QW modifier.',
  }),

  // === OPHTHALMOLOGICAL VISITS, DIAGNOSTICS, CL & SPECTACLES (92002-92499) ===
  def('92002', 'New Eye Visit (Intermediate)', 'visit_eye', 'office_visits', 85, {
    description: 'Ophthalmological services, new patient, intermediate',
    typicalModifiers: ['-25'],
  }),
  def('92004', 'New Eye Visit (Comprehensive)', 'visit_eye', 'office_visits', 149, {
    description: 'Ophthalmological services, new patient, comprehensive',
    typicalModifiers: ['-25'],
  }),
  def('92012', 'Est. Eye Visit (Intermediate)', 'visit_eye', 'office_visits', 88, {
    description: 'Ophthalmological services, established patient, intermediate',
    typicalModifiers: ['-25', '-24'],
  }),
  def('92014', 'Est. Eye Visit (Comprehensive)', 'visit_eye', 'office_visits', 124, {
    description: 'Ophthalmological services, established patient, comprehensive',
    typicalModifiers: ['-25', '-24'],
  }),
  def('92015', 'Refraction (Non-Covered Medicare)', 'diagnostic', 'office_visits', 22, {
    description: 'Determination of refractive state',
    supportedFamilies: ['refractive_error', 'cataract', 'low_vision_blindness', 'routine_exam_other'],
    nonCoveredMedicare: true,
    auditNote: 'Statutorily non-covered by Traditional Medicare (patient responsibility; ABN optional/courtesy).',
  }),
  def('92020', 'Gonioscopy', 'diagnostic', 'glaucoma_vf_ultrasound', 28, {
    description: 'Gonioscopy (separate procedure)',
    maxPerYearTypical: 2,
    supportedFamilies: [...ALL_GLAUCOMA_FAMILIES, 'anterior_uveitis', 'diabetic_retinopathy_pdr', 'retinal_vascular_occlusion'],
    clinicalRationale: 'Evaluates anterior chamber angle (open vs narrow/neovascularization). Paid once bilaterally.',
  }),
  def('92025', 'Corneal Topography', 'diagnostic', 'anterior_tear_lab', 36, {
    description: 'Computerized corneal topography, unilateral or bilateral',
    equipmentKey: 'topographer',
    maxPerYearTypical: 2,
    supportedFamilies: ['corneal_dystrophy_keratoconus', 'corneal_abrasion_trauma', 'general_anterior_segment', 'congenital_ocular_anomaly'],
  }),
  def('92060', 'Sensorimotor Exam', 'diagnostic', 'contact_lens_binocular', 60, {
    description: 'Sensorimotor examination with multiple measurements of ocular deviation',
    supportedFamilies: ['amblyopia_strabismus', 'neuro_ophthalmic_systemic', 'ocular_burn_orbital_trauma'],
  }),
  def('92065', 'Orthoptic Training (By Clinician)', 'minor_procedure', 'contact_lens_binocular', 51, {
    description: 'Orthoptic training; performed by a physician or other qualified health care professional',
    supportedFamilies: ['amblyopia_strabismus'],
  }),
  def('92066', 'Orthoptic Training (Supervised)', 'minor_procedure', 'contact_lens_binocular', 28, {
    description: 'Orthoptic training; under supervision of a physician or other qualified health care professional',
    supportedFamilies: ['amblyopia_strabismus'],
  }),
  def('92071', 'Bandage Contact Lens (OSD)', 'minor_procedure', 'contact_lens_binocular', 36, {
    description: 'Fitting of contact lens for treatment of ocular surface disease',
    supportedFamilies: ['corneal_abrasion_trauma', 'corneal_dystrophy_keratoconus', 'dry_eye_osd', 'general_anterior_segment', 'ocular_infection_herpes'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
    clinicalRationale: 'Protects cornea and accelerates epithelial healing in abrasion/erosion/severe OSD.',
  }),
  def('92072', 'CL Fit — Keratoconus', 'minor_procedure', 'contact_lens_binocular', 118, {
    description: 'Fitting of contact lens for management of keratoconus, initial fitting',
    supportedFamilies: ['corneal_dystrophy_keratoconus'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
  }),
  def('92081', 'Visual Field (Limited)', 'diagnostic', 'glaucoma_vf_ultrasound', 34, {
    description: 'Visual field examination, limited',
    equipmentKey: 'vf',
    supportedFamilies: ['glaucoma_suspect', 'optic_neuropathy', 'general_anterior_segment'],
  }),
  def('92082', 'Visual Field (Intermediate)', 'diagnostic', 'glaucoma_vf_ultrasound', 49, {
    description: 'Visual field examination, intermediate',
    equipmentKey: 'vf',
    supportedFamilies: ['glaucoma_suspect', 'optic_neuropathy', 'glaucoma_poag', 'hereditary_retinal_dystrophy'],
  }),
  def('92083', 'Visual Field (Extended)', 'diagnostic', 'glaucoma_vf_ultrasound', 63, {
    description: 'Visual field examination, extended (e.g., HVF 24-2 / 30-2 / 10-2 / Goldmann)',
    equipmentKey: 'vf',
    maxPerYearTypical: 3,
    supportedFamilies: [...ALL_GLAUCOMA_FAMILIES, 'optic_neuropathy', 'high_risk_medication', 'retinal_vascular_occlusion', 'hereditary_retinal_dystrophy', 'neuro_ophthalmic_systemic', 'low_vision_blindness'],
    clinicalRationale: 'Standard threshold perimetry for glaucoma, optic neuropathy, RP/dystrophies, or Plaquenil.',
  }),
  def('92100', 'Serial Tonometry', 'diagnostic', 'glaucoma_vf_ultrasound', 82, {
    description: 'Serial tonometry (separate procedure) with multiple measurements of IOP over extended time',
    supportedFamilies: [...ALL_GLAUCOMA_FAMILIES],
  }),
  def('92132', 'Anterior Segment OCT', 'diagnostic', 'imaging_oct_retina', 33, {
    description: 'SCODI, anterior segment',
    equipmentKey: 'oct',
    maxPerYearTypical: 2,
    supportedFamilies: ['glaucoma_angle_closure', 'corneal_dystrophy_keratoconus', 'corneal_abrasion_trauma', 'anterior_uveitis', 'ocular_infection_herpes', 'general_anterior_segment'],
  }),
  def('92133', 'OCT Optic Nerve (RNFL/GCC)', 'diagnostic', 'imaging_oct_retina', 41, {
    description: 'SCODI, posterior segment, optic nerve',
    equipmentKey: 'oct',
    maxPerYearTypical: 2,
    supportedFamilies: [...ALL_GLAUCOMA_FAMILIES, 'optic_neuropathy', 'neuro_ophthalmic_systemic'],
    clinicalRationale: 'Monitors RNFL & ganglion cell layer thinning. Mutually exclusive with 92134.',
    auditNote: 'NCCI Indicator 0 with 92134 — never bill both same-day.',
  }),
  def('92134', 'OCT Retina / Macula', 'diagnostic', 'imaging_oct_retina', 43, {
    description: 'SCODI, posterior segment, retina',
    equipmentKey: 'oct',
    maxPerYearTypical: 4,
    supportedFamilies: [...ALL_RETINA_FAMILIES, 'high_risk_medication'],
    clinicalRationale: 'Evaluates macular edema, subretinal fluid, drusen, dystrophies, CHRPE/nevus, and DR/AMD.',
    auditNote: 'NCCI Indicator 0 with 92133; NCCI Indicator 1 with 92250.',
  }),
  def('92136', 'Optical Biometry (Partial Coherence)', 'diagnostic', 'glaucoma_vf_ultrasound', 66, {
    description: 'Ophthalmic biometry by partial coherence interferometry with IOL power calculation',
    equipmentKey: 'biometer',
    supportedFamilies: ['cataract'],
  }),
  def('92137', 'OCT-A (Angiography, Retina/Macula)', 'diagnostic', 'imaging_oct_retina', 54, {
    description: 'Scanning computerized ophthalmic diagnostic imaging (SCODI), posterior segment, with optical coherence tomography angiography (OCT-A)',
    equipmentKey: 'octa',
    maxPerYearTypical: 2,
    supportedFamilies: [...ALL_RETINA_FAMILIES],
    clinicalRationale: 'Non-invasive retinal/choroidal vascular imaging (e.g., occult CNV, DR ischemia, RVO).',
    auditNote: 'Do NOT bill same-day with 92134 (OCT Retina) or 92133 (OCT ONH) — NCCI bundling applies; verify local MAC LCD.',
  }),
  def('92145', 'Corneal Hysteresis (ORA)', 'diagnostic', 'glaucoma_vf_ultrasound', 21, {
    description: 'Corneal hysteresis determination, by air impulse stimulation',
    equipmentKey: 'hysteresis',
    maxPerYearTypical: 1,
    supportedFamilies: ['glaucoma_poag', 'glaucoma_angle_closure', 'glaucoma_suspect'],
    auditNote: 'Confirm active MAC LCD coverage; some Medicare plans treat as non-covered/ABN.',
  }),
  def('92201', 'Extended Ophthalmoscopy (Retinal Drawing)', 'diagnostic', 'imaging_oct_retina', 24, {
    description: 'Ophthalmoscopy, extended; with retinal drawing and scleral depression of peripheral retinal disease',
    supportedFamilies: ['retinal_detachment_tear_pvd', 'ocular_oncology_nevus_chrpe', 'diabetic_retinopathy_pdr', 'hereditary_retinal_dystrophy', 'general_posterior_segment'],
  }),
  def('92202', 'Extended Ophthalmoscopy (Optic Nerve/Macula)', 'diagnostic', 'imaging_oct_retina', 15, {
    description: 'Ophthalmoscopy, extended; with drawing of optic nerve or macula',
    supportedFamilies: [...ALL_GLAUCOMA_FAMILIES, 'amd_wet', 'amd_dry', 'optic_neuropathy', 'ocular_oncology_nevus_chrpe'],
  }),
  def('92227', 'Remote Retinal Imaging (Screening)', 'diagnostic', 'imaging_oct_retina', 15, {
    description: 'Imaging of retina for detection or monitoring of disease; remote clinical staff review',
    equipmentKey: 'fundus_camera',
    supportedFamilies: DIABETIC_FAMILIES,
  }),
  def('92228', 'Remote Retinal Imaging (Physician Interp)', 'diagnostic', 'imaging_oct_retina', 31, {
    description: 'Imaging of retina for detection or monitoring of disease; remote physician/QHP review & report',
    equipmentKey: 'fundus_camera',
    supportedFamilies: DIABETIC_FAMILIES,
  }),
  def('92229', 'Autonomous AI Retinal Imaging', 'diagnostic', 'imaging_oct_retina', 46, {
    description: 'Imaging of retina for detection or monitoring of disease; point-of-care automated analysis (e.g., IDx-DR)',
    equipmentKey: 'fundus_camera',
    supportedFamilies: [...DIABETIC_FAMILIES, 'routine_exam_other'],
  }),
  def('92230', 'Fluorescein Angioscopy', 'diagnostic', 'imaging_oct_retina', 84, {
    description: 'Fluorescein angioscopy with interpretation and report',
    supportedFamilies: ALL_RETINA_FAMILIES,
  }),
  def('92235', 'Fluorescein Angiography (FA)', 'diagnostic', 'imaging_oct_retina', 132, {
    description: 'Fluorescein angiography (includes multiframe imaging) with interpretation and report',
    supportedFamilies: ALL_RETINA_FAMILIES,
    stateScopeRestricted: true,
    auditNote: 'Confirm state optometric scope for IV fluorescein injection.',
  }),
  def('92240', 'ICG Angiography', 'diagnostic', 'imaging_oct_retina', 165, {
    description: 'Indocyanine green angiography with interpretation and report',
    supportedFamilies: ['amd_wet', 'ocular_oncology_nevus_chrpe', 'general_posterior_segment'],
    stateScopeRestricted: true,
  }),
  def('92242', 'FA + ICG Angiography Combined', 'diagnostic', 'imaging_oct_retina', 198, {
    description: 'Fluorescein angiography and indocyanine green angiography, same session',
    supportedFamilies: ['amd_wet', 'ocular_oncology_nevus_chrpe', 'general_posterior_segment'],
    stateScopeRestricted: true,
  }),
  def('92250', 'Fundus Photo / Optos', 'diagnostic', 'imaging_oct_retina', 40, {
    description: 'Fundus photography with interpretation and report',
    equipmentKey: 'fundus_camera',
    maxPerYearTypical: 2,
    supportedFamilies: [...ALL_RETINA_FAMILIES, ...ALL_GLAUCOMA_FAMILIES, 'optic_neuropathy', 'high_risk_medication'],
    typicalModifiers: ['-59', '-XS'],
    clinicalRationale: 'Documents baseline/progression of optic disc, retinal hemorrhages, CHRPE, choroidal nevus, RP, or DR.',
    auditNote: 'NCCI Indicator 1 with 92133/92134 — stagger to follow-up visit to prevent bundling write-offs.',
  }),
  def('92260', 'Ophthalmodynamometry', 'diagnostic', 'imaging_oct_retina', 19, {
    description: 'Ophthalmodynamometry',
    supportedFamilies: ['retinal_vascular_occlusion', 'neuro_ophthalmic_systemic'],
  }),
  def('92270', 'Electro-Oculography (EOG)', 'diagnostic', 'imaging_oct_retina', 102, {
    description: 'Electro-oculography with interpretation and report',
    equipmentKey: 'electrophysiology',
    supportedFamilies: ['hereditary_retinal_dystrophy', 'high_risk_medication'],
  }),
  def('92273', 'Full-Field ERG', 'diagnostic', 'imaging_oct_retina', 124, {
    description: 'Electroretinography (ERG), with interpretation and report; full field',
    equipmentKey: 'electrophysiology',
    supportedFamilies: ['hereditary_retinal_dystrophy', 'retinal_vascular_occlusion', 'high_risk_medication', 'low_vision_blindness'],
    clinicalRationale: 'Key functional test for Retinitis Pigmentosa and hereditary retinal dystrophies.',
  }),
  def('92274', 'Multifocal ERG (mfERG)', 'diagnostic', 'imaging_oct_retina', 95, {
    description: 'Electroretinography (ERG), with interpretation and report; multifocal',
    equipmentKey: 'electrophysiology',
    supportedFamilies: ['hereditary_retinal_dystrophy', 'high_risk_medication', 'amd_dry'],
    clinicalRationale: 'AAO-recommended objective adjunct for Plaquenil toxicity & macular dystrophies.',
  }),
  def('92283', 'Color Vision Exam (Extended)', 'diagnostic', 'anterior_tear_lab', 48, {
    description: 'Color vision examination, extended (e.g., anomaloscope or equivalent)',
    supportedFamilies: ['hereditary_retinal_dystrophy', 'optic_neuropathy', 'high_risk_medication', 'low_vision_blindness'],
  }),
  def('92284', 'Dark Adaptation Exam', 'diagnostic', 'imaging_oct_retina', 62, {
    description: 'Dark adaptation examination with interpretation and report',
    equipmentKey: 'electrophysiology',
    supportedFamilies: ['amd_dry', 'hereditary_retinal_dystrophy'],
  }),
  def('92285', 'External Ocular Photo', 'diagnostic', 'anterior_tear_lab', 23, {
    description: 'External ocular photography with interpretation and report',
    equipmentKey: 'fundus_camera',
    supportedFamilies: ALL_ANTERIOR_FAMILIES,
  }),
  def('92286', 'Anterior Segment Photo / Specular', 'diagnostic', 'anterior_tear_lab', 42, {
    description: 'Anterior segment imaging with interpretation and report; with specular microscopy & endothelial cell analysis',
    equipmentKey: 'specular',
    supportedFamilies: ['corneal_dystrophy_keratoconus', 'cataract', 'general_anterior_segment'],
  }),
  def('92287', 'Anterior Segment Imaging w/ FA', 'diagnostic', 'anterior_tear_lab', 112, {
    description: 'Anterior segment imaging with interpretation and report; with fluorescein angiography',
    supportedFamilies: ['anterior_uveitis', 'corneal_abrasion_trauma', 'ocular_oncology_nevus_chrpe'],
  }),
  def('92310', 'CL Rx & Fit — Both Eyes (Corneal)', 'minor_procedure', 'contact_lens_binocular', 82, {
    description: 'Prescription of optical and physical characteristics of and fitting of contact lens, corneal lens, both eyes',
    supportedFamilies: ['refractive_error', 'corneal_dystrophy_keratoconus'],
    nonCoveredMedicare: true,
  }),
  def('92311', 'CL Rx & Fit — Aphakia, 1 Eye', 'minor_procedure', 'contact_lens_binocular', 94, {
    description: 'Prescription & fitting of contact lens for aphakia; 1 eye',
    supportedFamilies: ['cataract', 'congenital_ocular_anomaly'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
  }),
  def('92312', 'CL Rx & Fit — Aphakia, Both Eyes', 'minor_procedure', 'contact_lens_binocular', 112, {
    description: 'Prescription & fitting of contact lens for aphakia; both eyes',
    supportedFamilies: ['cataract', 'congenital_ocular_anomaly'],
  }),
  def('92313', 'CL Rx & Fit — Corneoscleral', 'minor_procedure', 'contact_lens_binocular', 96, {
    description: 'Prescription & fitting of corneoscleral lens (e.g., scleral lens for irregular cornea/OSD)',
    supportedFamilies: ['corneal_dystrophy_keratoconus', 'dry_eye_osd'],
  }),
  def('92314', 'CL Fit — Tech Supervised (Corneal)', 'minor_procedure', 'contact_lens_binocular', 68, {
    description: 'Prescription of optical and physical characteristics of contact lens, supervision only, both eyes',
    supportedFamilies: ['refractive_error'],
    nonCoveredMedicare: true,
  }),
  def('92315', 'CL Fit — Aphakia 1 Eye (Supervised)', 'minor_procedure', 'contact_lens_binocular', 72, {
    description: 'Contact lens supervision for aphakia, 1 eye',
    supportedFamilies: ['cataract'],
    typicalModifiers: ['-RT', '-LT'],
    bilateral: false,
  }),
  def('92316', 'CL Fit — Aphakia Both Eyes (Supervised)', 'minor_procedure', 'contact_lens_binocular', 94, {
    description: 'Contact lens supervision for aphakia, both eyes',
    supportedFamilies: ['cataract'],
  }),
  def('92317', 'CL Fit — Corneoscleral (Supervised)', 'minor_procedure', 'contact_lens_binocular', 76, {
    description: 'Contact lens supervision, corneoscleral lens',
    supportedFamilies: ['corneal_dystrophy_keratoconus', 'dry_eye_osd'],
  }),
  def('92325', 'Modification of Contact Lens', 'minor_procedure', 'contact_lens_binocular', 39, {
    description: 'Modification of contact lens (separate procedure)',
    supportedFamilies: ['corneal_dystrophy_keratoconus', 'refractive_error'],
  }),
  def('92326', 'Replacement of Contact Lens', 'minor_procedure', 'contact_lens_binocular', 36, {
    description: 'Replacement of contact lens',
    supportedFamilies: ['corneal_dystrophy_keratoconus', 'cataract'],
  }),
  def('92340', 'Fitting of Spectacles (Monofocal)', 'optical_vcode', 'optical_vcodes', 28, {
    description: 'Fitting of spectacles, except for aphakia; monofocal',
    supportedFamilies: OPTICAL_FAMILIES,
    nonCoveredMedicare: true,
  }),
  def('92341', 'Fitting of Spectacles (Bifocal)', 'optical_vcode', 'optical_vcodes', 34, {
    description: 'Fitting of spectacles, except for aphakia; bifocal',
    supportedFamilies: OPTICAL_FAMILIES,
    nonCoveredMedicare: true,
  }),
  def('92342', 'Fitting of Spectacles (Multifocal)', 'optical_vcode', 'optical_vcodes', 38, {
    description: 'Fitting of spectacles, except for aphakia; multifocal, other than bifocal',
    supportedFamilies: OPTICAL_FAMILIES,
    nonCoveredMedicare: true,
  }),
  def('92352', 'Fitting Aphakia Spectacles (Monofocal)', 'optical_vcode', 'optical_vcodes', 38, {
    description: 'Fitting of spectacle prosthesis for aphakia; monofocal',
    supportedFamilies: ['cataract', 'routine_exam_other'],
  }),
  def('92353', 'Fitting Aphakia Spectacles (Multifocal)', 'optical_vcode', 'optical_vcodes', 44, {
    description: 'Fitting of spectacle prosthesis for aphakia; multifocal',
    supportedFamilies: ['cataract', 'routine_exam_other'],
  }),
  def('92354', 'Fitting Low Vision Aid (Single)', 'optical_vcode', 'low_vision_prosthetics', 32, {
    description: 'Fitting of spectacle mounted low vision aid; single element system',
    supportedFamilies: LOW_VISION_FAMILIES,
  }),
  def('92355', 'Fitting Low Vision Aid (Telescopic)', 'optical_vcode', 'low_vision_prosthetics', 48, {
    description: 'Fitting of spectacle mounted low vision aid; telescopic or other compound lens system',
    supportedFamilies: LOW_VISION_FAMILIES,
  }),
  def('92358', 'Prosthesis Service for Aphakia', 'optical_vcode', 'low_vision_prosthetics', 24, {
    description: 'Prosthesis service for aphakia, temporary (disposable or loan)',
    supportedFamilies: ['cataract'],
  }),
  def('92370', 'Repair/Refitting Spectacles', 'optical_vcode', 'optical_vcodes', 22, {
    description: 'Repair and refitting spectacles; except for aphakia',
    supportedFamilies: OPTICAL_FAMILIES,
    nonCoveredMedicare: true,
  }),
  def('92371', 'Repair/Refitting Aphakia Spectacles', 'optical_vcode', 'optical_vcodes', 18, {
    description: 'Repair and refitting spectacles; spectacle prosthesis for aphakia',
    supportedFamilies: ['cataract', 'routine_exam_other'],
  }),
  def('92499', 'Unlisted Ophthalmological Service', 'diagnostic', 'mips_quality_cat3', 0, {
    description: 'Unlisted ophthalmological service or procedure',
    auditNote: 'Requires operative/clinical report and manual payer review.',
  }),

  // === VEP & THERAPEUTIC INJECTION (95930, 96372) ===
  def('95930', 'Visual Evoked Potential (VEP)', 'diagnostic', 'anterior_tear_lab', 68, {
    description: 'Visual evoked potential (VEP) checkerboard or flash testing, CNS except glaucoma',
    equipmentKey: 'electrophysiology',
    supportedFamilies: ['optic_neuropathy', 'neuro_ophthalmic_systemic', 'hereditary_retinal_dystrophy', 'amblyopia_strabismus', 'low_vision_blindness'],
    auditNote: 'Many payers restrict VEP for routine glaucoma screening; link to optic neuropathy/neurologic Dx.',
  }),
  def('96372', 'Therapeutic Injection (SC/IM)', 'minor_procedure', 'drugs_supplies_hcpcs', 15, {
    description: 'Therapeutic, prophylactic, or diagnostic injection; subcutaneous or intramuscular',
    supportedFamilies: ['anterior_uveitis', 'neuro_ophthalmic_systemic', 'ocular_infection_herpes'],
    stateScopeRestricted: true,
  }),

  // === TELEHEALTH E/M (98000-98015) ===
  ...([
    ['98000', 'Telehealth New Audio-Video (SF)', 68],
    ['98001', 'Telehealth New Audio-Video (Low)', 105],
    ['98002', 'Telehealth New Audio-Video (Mod)', 158],
    ['98003', 'Telehealth New Audio-Video (High)', 210],
    ['98004', 'Telehealth Est Audio-Video (SF)', 52],
    ['98005', 'Telehealth Est Audio-Video (Low)', 85],
    ['98006', 'Telehealth Est Audio-Video (Mod)', 122],
    ['98007', 'Telehealth Est Audio-Video (High)', 170],
    ['98008', 'Telehealth New Audio-Only (SF)', 46],
    ['98009', 'Telehealth New Audio-Only (Low)', 72],
    ['98010', 'Telehealth New Audio-Only (Mod)', 108],
    ['98011', 'Telehealth New Audio-Only (High)', 142],
    ['98012', 'Telehealth Est Audio-Only (SF)', 38],
    ['98013', 'Telehealth Est Audio-Only (Low)', 59],
    ['98014', 'Telehealth Est Audio-Only (Mod)', 86],
    ['98015', 'Telehealth Est Audio-Only (High)', 118],
  ] as const).map(([c, label, fee]) =>
    def(c, label, 'telehealth', 'telehealth_snf_home', fee, {
      auditNote: 'Do NOT bill same-day with an in-person office visit (992xx/920xx). Verify payer telehealth coverage.',
    })
  ),

  // === VISION SCREENING (99173-99177) ===
  def('99173', 'Visual Acuity Screening Test', 'diagnostic', 'anterior_tear_lab', 4, {
    description: 'Screening test of visual acuity, quantitative, bilateral',
    nonCoveredMedicare: true,
    supportedFamilies: ['routine_exam_other', 'amblyopia_strabismus', 'refractive_error'],
  }),
  def('99174', 'Instrument Ocular Screening (Remote)', 'diagnostic', 'anterior_tear_lab', 19, {
    description: 'Instrument-based ocular screening, bilateral; with remote analysis and report',
    nonCoveredMedicare: true,
    supportedFamilies: ['amblyopia_strabismus', 'routine_exam_other'],
  }),
  def('99177', 'Instrument Ocular Screening (On-Site)', 'diagnostic', 'anterior_tear_lab', 12, {
    description: 'Instrument-based ocular screening, bilateral; with on-site analysis',
    nonCoveredMedicare: true,
    supportedFamilies: ['amblyopia_strabismus', 'routine_exam_other'],
  }),

  // === OFFICE E/M (99202-99215) ===
  def('99202', 'New Patient E/M (Straightforward)', 'visit_em', 'office_visits', 73, { typicalModifiers: ['-25'] }),
  def('99203', 'New Patient E/M (Low MDM)', 'visit_em', 'office_visits', 112, { typicalModifiers: ['-25'] }),
  def('99204', 'New Patient E/M (Moderate MDM)', 'visit_em', 'office_visits', 168, { typicalModifiers: ['-25'] }),
  def('99205', 'New Patient E/M (High MDM)', 'visit_em', 'office_visits', 222, { typicalModifiers: ['-25'] }),
  def('99211', 'Est. Patient E/M (Nurse/Tech Visit)', 'visit_em', 'office_visits', 24, {
    description: 'Office/outpatient visit, established patient, minimal (may not require physician presence)',
  }),
  def('99212', 'Est. Patient E/M (Straightforward)', 'visit_em', 'office_visits', 56, { typicalModifiers: ['-25', '-24'] }),
  def('99213', 'Est. Patient E/M (Low MDM)', 'visit_em', 'office_visits', 91, { typicalModifiers: ['-25', '-24'] }),
  def('99214', 'Est. Patient E/M (Moderate MDM)', 'visit_em', 'office_visits', 129, { typicalModifiers: ['-25', '-24'] }),
  def('99215', 'Est. Patient E/M (High MDM)', 'visit_em', 'office_visits', 181, { typicalModifiers: ['-25', '-24'] }),

  // === OUTPATIENT CONSULTATIONS (99242-99245) ===
  ...([
    ['99242', 'Outpatient Consult (SF MDM)', 72],
    ['99243', 'Outpatient Consult (Low MDM)', 108],
    ['99244', 'Outpatient Consult (Mod MDM)', 162],
    ['99245', 'Outpatient Consult (High MDM)', 212],
  ] as const).map(([c, label, fee]) =>
    def(c, label, 'visit_em', 'office_visits', fee, {
      auditNote: 'Medicare no longer pays 99242–99245; use 99202–99205 for Medicare patients.',
    })
  ),

  // === NURSING FACILITY / SNF (99304-99310) ===
  ...([
    ['99304', 'SNF Initial Care (SF/Low)', 91],
    ['99305', 'SNF Initial Care (Mod MDM)', 132],
    ['99306', 'SNF Initial Care (High MDM)', 174],
    ['99307', 'SNF Subsequent Care (SF)', 46],
    ['99308', 'SNF Subsequent Care (Low)', 72],
    ['99309', 'SNF Subsequent Care (Mod)', 104],
    ['99310', 'SNF Subsequent Care (High)', 148],
  ] as const).map(([c, label, fee]) => def(c, label, 'visit_em', 'telehealth_snf_home', fee)),

  // === HOME / RESIDENCE VISITS (99341-99350) ===
  ...([
    ['99341', 'Home Visit New (SF)', 56],
    ['99342', 'Home Visit New (Low)', 84],
    ['99344', 'Home Visit New (Mod)', 168],
    ['99345', 'Home Visit New (High)', 212],
    ['99347', 'Home Visit Est (SF)', 48],
    ['99348', 'Home Visit Est (Low)', 76],
    ['99349', 'Home Visit Est (Mod)', 124],
    ['99350', 'Home Visit Est (High)', 176],
  ] as const).map(([c, label, fee]) => def(c, label, 'visit_em', 'telehealth_snf_home', fee)),

  // === ONLINE DIGITAL & PHONE E/M (99421-99443) ===
  ...([
    ['99421', 'Online Digital E/M (5–10 min)', 15],
    ['99422', 'Online Digital E/M (11–20 min)', 30],
    ['99423', 'Online Digital E/M (21+ min)', 49],
    ['99441', 'Phone E/M (5–10 min)', 52],
    ['99442', 'Phone E/M (11–20 min)', 88],
    ['99443', 'Phone E/M (21–30 min)', 126],
  ] as const).map(([c, label, fee]) =>
    def(c, label, 'telehealth', 'telehealth_snf_home', fee, {
      auditNote: 'Cumulative 7-day window; cannot duplicate an in-person E/M for same condition.',
    })
  ),

  // === HCPCS SUPPLIES, DRUGS & ROUTINE VISION (A/J/S CODES) ===
  def('A4262', 'Temporary Punctal Plug (Collagen)', 'drug_supply', 'drugs_supplies_hcpcs', 8, {
    description: 'Temporary, absorbable lacrimal duct implant, each',
    supportedFamilies: ['dry_eye_osd'],
    nonCoveredMedicare: true,
    auditNote: 'Supply is bundled into 68761 under Medicare Part B.',
  }),
  def('A4263', 'Permanent Punctal Plug (Silicone)', 'drug_supply', 'drugs_supplies_hcpcs', 14, {
    description: 'Permanent, long-term, non-dissolvable lacrimal duct implant, each',
    supportedFamilies: ['dry_eye_osd'],
    nonCoveredMedicare: true,
    auditNote: 'Supply is bundled into 68761 under Medicare Part B.',
  }),
  def('J0135', 'Adalimumab (Humira) Injection', 'drug_supply', 'drugs_supplies_hcpcs', 0, {
    description: 'Injection, adalimumab, 20 mg',
    supportedFamilies: ['anterior_uveitis'],
    auditNote: 'Rare in optometry; verify state prescribing/injection scope & specialty pharmacy billing.',
  }),
  def('J0702', 'Betamethasone Acetate/Sod Phos', 'drug_supply', 'drugs_supplies_hcpcs', 8, {
    description: 'Injection, betamethasone acetate 3 mg and betamethasone sodium phosphate 3 mg',
    supportedFamilies: ['anterior_uveitis', 'conjunctivitis_blepharitis'],
    stateScopeRestricted: true,
  }),
  def('J1030', 'Methylprednisolone Acetate (40mg)', 'drug_supply', 'drugs_supplies_hcpcs', 10, {
    description: 'Injection, methylprednisolone acetate, 40 mg (Depo-Medrol)',
    supportedFamilies: ['anterior_uveitis', 'neuro_ophthalmic_systemic'],
    stateScopeRestricted: true,
  }),
  def('J3301', 'Triamcinolone Acetonide (10mg)', 'drug_supply', 'drugs_supplies_hcpcs', 4, {
    description: 'Injection, triamcinolone acetonide, not otherwise specified, 10 mg (Kenalog)',
    supportedFamilies: ['conjunctivitis_blepharitis', 'anterior_uveitis'],
    stateScopeRestricted: true,
    clinicalRationale: 'Intralesional steroid for stubborn chalazion or inflammatory orbit/lid lesion.',
  }),
  def('S0620', 'Routine Eye Exam — New Pt', 'visit_eye', 'drugs_supplies_hcpcs', 95, {
    description: 'Routine ophthalmological examination including refraction; new patient',
    nonCoveredMedicare: true,
    supportedFamilies: ['routine_exam_other', 'refractive_error'],
    auditNote: 'Commercial vision plan code — NOT covered by Traditional Medicare.',
  }),
  def('S0621', 'Routine Eye Exam — Est. Pt', 'visit_eye', 'drugs_supplies_hcpcs', 85, {
    description: 'Routine ophthalmological examination including refraction; established patient',
    nonCoveredMedicare: true,
    supportedFamilies: ['routine_exam_other', 'refractive_error'],
    auditNote: 'Commercial vision plan code — NOT covered by Traditional Medicare.',
  }),

  // === HCPCS FRAMES (V2020-V2025) ===
  def('V2020', 'Frames, Purchases', 'optical_vcode', 'optical_vcodes', 75, { supportedFamilies: OPTICAL_FAMILIES, nonCoveredMedicare: true }),
  def('V2025', 'Deluxe Frame', 'optical_vcode', 'optical_vcodes', 0, { supportedFamilies: OPTICAL_FAMILIES, nonCoveredMedicare: true }),

  // === SINGLE VISION LENSES (V2100-V2199) ===
  ...([
    ['V2100', 'SV Sphere, ≤±4.00D'],
    ['V2101', 'SV Sphere, ±4.12 to ±7.00D'],
    ['V2102', 'SV Sphere, ±7.12 to ±20.00D'],
    ['V2103', 'SV Spherocyl ≤±4.00 / ≤2.00C'],
    ['V2104', 'SV Spherocyl ≤±4.00 / 2.12–4.00C'],
    ['V2105', 'SV Spherocyl ≤±4.00 / 4.25–6.00C'],
    ['V2106', 'SV Spherocyl ≤±4.00 / >6.00C'],
    ['V2107', 'SV Spherocyl ±4.25–7.00 / ≤2.00C'],
    ['V2108', 'SV Spherocyl ±4.25–7.00 / 2.12–4.00C'],
    ['V2109', 'SV Spherocyl ±4.25–7.00 / 4.25–6.00C'],
    ['V2110', 'SV Spherocyl ±4.25–7.00 / >6.00C'],
    ['V2111', 'SV Spherocyl ±7.25–12.00 / ≤2.25C'],
    ['V2112', 'SV Spherocyl ±7.25–12.00 / 2.50–4.00C'],
    ['V2113', 'SV Spherocyl ±7.25–12.00 / 4.25–6.00C'],
    ['V2114', 'SV Sphere >±12.00D'],
    ['V2115', 'SV Lenticular (Myodisc), Per Lens'],
    ['V2118', 'SV Aniseikonic Lens, Per Lens'],
    ['V2121', 'SV Lenticular, Aphakia, Per Lens'],
    ['V2199', 'SV Lens, Not Otherwise Classified'],
  ] as const).map(([c, label]) =>
    def(c, label, 'optical_vcode', 'optical_vcodes', 35, {
      supportedFamilies: OPTICAL_FAMILIES,
      typicalModifiers: ['-RT', '-LT'],
      bilateral: false,
      nonCoveredMedicare: true,
      auditNote: 'Covered by Medicare Part B DME MAC ONLY once after each cataract extraction w/ IOL (pseudophakia/aphakia).',
    })
  ),

  // === BIFOCAL LENSES (V2200-V2299) ===
  ...([
    ['V2200', 'Bifocal Sphere, ≤±4.00D'],
    ['V2201', 'Bifocal Sphere, ±4.12 to ±7.00D'],
    ['V2202', 'Bifocal Sphere, ±7.12 to ±20.00D'],
    ['V2203', 'Bifocal Spherocyl ≤±4.00 / ≤2.00C'],
    ['V2204', 'Bifocal Spherocyl ≤±4.00 / 2.12–4.00C'],
    ['V2205', 'Bifocal Spherocyl ≤±4.00 / 4.25–6.00C'],
    ['V2206', 'Bifocal Spherocyl ≤±4.00 / >6.00C'],
    ['V2207', 'Bifocal Spherocyl ±4.25–7.00 / ≤2.00C'],
    ['V2208', 'Bifocal Spherocyl ±4.25–7.00 / 2.12–4.00C'],
    ['V2209', 'Bifocal Spherocyl ±4.25–7.00 / 4.25–6.00C'],
    ['V2210', 'Bifocal Spherocyl ±4.25–7.00 / >6.00C'],
    ['V2211', 'Bifocal Spherocyl ±7.25–12.00 / ≤2.25C'],
    ['V2212', 'Bifocal Spherocyl ±7.25–12.00 / 2.50–4.00C'],
    ['V2213', 'Bifocal Spherocyl ±7.25–12.00 / 4.25–6.00C'],
    ['V2214', 'Bifocal Sphere >±12.00D'],
    ['V2215', 'Bifocal Lenticular (Myodisc)'],
    ['V2218', 'Bifocal Aniseikonic Lens'],
    ['V2219', 'Bifocal Seg Width >28mm'],
    ['V2220', 'Bifocal Add >3.25D'],
    ['V2221', 'Bifocal Lenticular, Aphakia'],
    ['V2299', 'Specialty Bifocal, NOC'],
  ] as const).map(([c, label]) =>
    def(c, label, 'optical_vcode', 'optical_vcodes', 55, {
      supportedFamilies: OPTICAL_FAMILIES,
      typicalModifiers: ['-RT', '-LT'],
      bilateral: false,
      nonCoveredMedicare: true,
    })
  ),

  // === TRIFOCAL LENSES (V2300-V2399) ===
  ...([
    ['V2300', 'Trifocal Sphere, ≤±4.00D'],
    ['V2301', 'Trifocal Sphere, ±4.12 to ±7.00D'],
    ['V2302', 'Trifocal Sphere, ±7.12 to ±20.00D'],
    ['V2303', 'Trifocal Spherocyl ≤±4.00 / ≤2.00C'],
    ['V2304', 'Trifocal Spherocyl ≤±4.00 / 2.12–4.00C'],
    ['V2305', 'Trifocal Spherocyl ≤±4.00 / 4.25–6.00C'],
    ['V2306', 'Trifocal Spherocyl ≤±4.00 / >6.00C'],
    ['V2307', 'Trifocal Spherocyl ±4.25–7.00 / ≤2.00C'],
    ['V2308', 'Trifocal Spherocyl ±4.25–7.00 / 2.12–4.00C'],
    ['V2309', 'Trifocal Spherocyl ±4.25–7.00 / 4.25–6.00C'],
    ['V2310', 'Trifocal Spherocyl ±4.25–7.00 / >6.00C'],
    ['V2311', 'Trifocal Spherocyl ±7.25–12.00 / ≤2.25C'],
    ['V2312', 'Trifocal Spherocyl ±7.25–12.00 / 2.50–4.00C'],
    ['V2313', 'Trifocal Spherocyl ±7.25–12.00 / 4.25–6.00C'],
    ['V2314', 'Trifocal Sphere >±12.00D'],
    ['V2315', 'Trifocal Lenticular (Myodisc)'],
    ['V2318', 'Trifocal Aniseikonic Lens'],
    ['V2319', 'Trifocal Seg Width >28mm'],
    ['V2320', 'Trifocal Add >3.25D'],
    ['V2321', 'Trifocal Lenticular, Aphakia'],
    ['V2399', 'Specialty Trifocal, NOC'],
  ] as const).map(([c, label]) =>
    def(c, label, 'optical_vcode', 'optical_vcodes', 72, {
      supportedFamilies: OPTICAL_FAMILIES,
      typicalModifiers: ['-RT', '-LT'],
      bilateral: false,
      nonCoveredMedicare: true,
    })
  ),

  // === VARIABLE ASPHERICITY / LENTICULAR (V2410-V2499) ===
  def('V2410', 'Variable Asphericity Lens, SV', 'optical_vcode', 'optical_vcodes', 85, { supportedFamilies: OPTICAL_FAMILIES, bilateral: false, typicalModifiers: ['-RT', '-LT'], nonCoveredMedicare: true }),
  def('V2430', 'Variable Asphericity Lens, Bifocal', 'optical_vcode', 'optical_vcodes', 105, { supportedFamilies: OPTICAL_FAMILIES, bilateral: false, typicalModifiers: ['-RT', '-LT'], nonCoveredMedicare: true }),
  def('V2499', 'Variable Sphericity Lens, NOC', 'optical_vcode', 'optical_vcodes', 0, { supportedFamilies: OPTICAL_FAMILIES, bilateral: false, typicalModifiers: ['-RT', '-LT'], nonCoveredMedicare: true }),

  // === CONTACT LENS MATERIALS (V2500-V2599) ===
  ...([
    ['V2500', 'CL PMMA, Spherical, Per Lens'],
    ['V2501', 'CL PMMA, Toric/Prism Ballast'],
    ['V2502', 'CL PMMA, Bifocal'],
    ['V2503', 'CL PMMA, Color Vision Deficiency'],
    ['V2510', 'CL RGP, Spherical, Per Lens'],
    ['V2511', 'CL RGP, Toric/Prism Ballast'],
    ['V2512', 'CL RGP, Bifocal'],
    ['V2513', 'CL RGP, Extended Wear'],
    ['V2520', 'CL Hydrophilic Soft, Spherical'],
    ['V2521', 'CL Hydrophilic Soft, Toric'],
    ['V2522', 'CL Hydrophilic Soft, Bifocal'],
    ['V2523', 'CL Hydrophilic Soft, Extended Wear'],
    ['V2530', 'CL Scleral, Gas Impermeable'],
    ['V2531', 'CL Scleral, Gas Permeable (KCN/OSD)'],
    ['V2599', 'Contact Lens, Other Type'],
  ] as const).map(([c, label]) =>
    def(c, label, 'optical_vcode', 'contact_lens_binocular', c === 'V2531' ? 420 : 65, {
      supportedFamilies: ['corneal_dystrophy_keratoconus', 'dry_eye_osd', 'refractive_error', 'cataract', 'corneal_abrasion_trauma'],
      typicalModifiers: ['-RT', '-LT'],
      bilateral: false,
      nonCoveredMedicare: c !== 'V2531',
    })
  ),

  // === LOW VISION AIDS & OCULAR PROSTHETICS (V2600-V2629) ===
  def('V2600', 'Hand-Held Low Vision Aid', 'optical_vcode', 'low_vision_prosthetics', 0, {
    description: 'Hand held low vision aids and other nonspectacle mounted aids',
    supportedFamilies: LOW_VISION_FAMILIES,
    nonCoveredMedicare: true,
  }),
  def('V2610', 'Single-Lens Spectacle Mounted Aid', 'optical_vcode', 'low_vision_prosthetics', 0, {
    description: 'Single lens spectacle mounted low vision aids',
    supportedFamilies: LOW_VISION_FAMILIES,
    nonCoveredMedicare: true,
  }),
  def('V2615', 'Telescopic/Compound Low Vision Aid', 'optical_vcode', 'low_vision_prosthetics', 0, {
    description: 'Telescopic and other compound lens system (e.g., bioptic telescope)',
    supportedFamilies: LOW_VISION_FAMILIES,
    nonCoveredMedicare: true,
  }),
  def('V2623', 'Prosthetic Eye, Plastic, Custom', 'optical_vcode', 'low_vision_prosthetics', 950, { supportedFamilies: ['congenital_ocular_anomaly', 'corneal_abrasion_trauma', 'ocular_oncology_nevus_chrpe'] }),
  def('V2624', 'Polishing/Resurfacing Ocular Prosthesis', 'optical_vcode', 'low_vision_prosthetics', 68, { supportedFamilies: ['routine_exam_other'] }),
  def('V2625', 'Enlargement of Ocular Prosthesis', 'optical_vcode', 'low_vision_prosthetics', 320, { supportedFamilies: ['routine_exam_other'] }),
  def('V2626', 'Reduction of Ocular Prosthesis', 'optical_vcode', 'low_vision_prosthetics', 240, { supportedFamilies: ['routine_exam_other'] }),
  def('V2627', 'Scleral Cover Shell', 'optical_vcode', 'low_vision_prosthetics', 1120, { supportedFamilies: ['corneal_abrasion_trauma', 'congenital_ocular_anomaly', 'dry_eye_osd'] }),
  def('V2628', 'Fabrication/Fitting Ocular Conformer', 'optical_vcode', 'low_vision_prosthetics', 285, { supportedFamilies: ['corneal_abrasion_trauma', 'ocular_oncology_nevus_chrpe'] }),
  def('V2629', 'Prosthetic Eye, Other Type', 'optical_vcode', 'low_vision_prosthetics', 0, { supportedFamilies: ['routine_exam_other'] }),

  // === OPTICAL LENS ADD-ONS, COATINGS, PRISM & PROGRESSIVES (V2700-V2799) ===
  ...([
    ['V2700', 'Balance Lens, Per Lens'],
    ['V2702', 'Deluxe Lens Feature'],
    ['V2710', 'Slab Off Prism, Glass/Plastic'],
    ['V2715', 'Prism, Per Lens'],
    ['V2718', 'Press-On Lens, Fresnel Prism'],
    ['V2730', 'Special Base Curve, Per Lens'],
    ['V2744', 'Tint, Photochromic, Per Lens'],
    ['V2745', 'Tint, Any Color (excl Photochromic)'],
    ['V2750', 'Anti-Reflective (AR) Coating'],
    ['V2755', 'UV Lens Coating, Per Lens'],
    ['V2756', 'Eye Glass Case'],
    ['V2760', 'Scratch-Resistant Coating'],
    ['V2761', 'Mirror Coating, Per Lens'],
    ['V2762', 'Polarization, Any Lens Material'],
    ['V2770', 'Occluder Lens, Per Lens'],
    ['V2780', 'Oversize Lens, Per Lens'],
    ['V2781', 'Progressive Lens, Per Lens'],
    ['V2782', 'High-Index Lens (1.54–1.60/1.66)'],
    ['V2783', 'High-Index Lens (≥1.61/1.67+)'],
    ['V2784', 'Polycarbonate / Trivex Lens'],
    ['V2785', 'Processing/Handling Corneal Tissue'],
    ['V2786', 'Specialty Occupational Multifocal'],
    ['V2787', 'Astigmatism-Correcting IOL (Non-Cov)'],
    ['V2788', 'Presbyopia-Correcting IOL (Non-Cov)'],
    ['V2790', 'Amniotic Membrane (Supply/NOC)'],
    ['V2797', 'Vision Supply / Accessory'],
    ['V2799', 'Vision Item/Service, NOC'],
  ] as const).map(([c, label]) =>
    def(c, label, 'optical_vcode', 'optical_vcodes', c === 'V2785' ? 0 : 25, {
      supportedFamilies: c === 'V2715' || c === 'V2718' ? ['amblyopia_strabismus', 'neuro_ophthalmic_systemic', ...OPTICAL_FAMILIES] : OPTICAL_FAMILIES,
      typicalModifiers: ['-RT', '-LT'],
      bilateral: false,
      nonCoveredMedicare: c !== 'V2785' && c !== 'V2718' && c !== 'V2715',
    })
  ),
];

export const CPT_CATALOG: Record<string, CptCodeDef> = Object.fromEntries(
  RAW_ENTRIES.map((entry) => [entry.code, entry])
);

export const ALL_CPT_CODES = RAW_ENTRIES.map((e) => e.code);

export const CHECKER_PROCEDURE_CODES = [
  '92071',
  '92020',
  '92250',
  '68761',
  '92133',
  '92134',
  '92137',
  '92083',
  '76514',
  '92145',
  '65778',
  '65855',
  '66821',
  '83861',
  'V2600',
];
