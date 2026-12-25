import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const PROJECT_ROOT = process.cwd();
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'src', 'data', 'icd10-optometry.json');
const LOCAL_TMP = path.join(PROJECT_ROOT, 'scripts', 'tmp');
const CDC_ZIP_URL =
  'https://ftp.cdc.gov/pub/health_statistics/nchs/Publications/ICD10CM/2026/icd10cm-Code%20Descriptions-2026.zip';

function ensureSourceFile() {
  const existingLocal = path.join(LOCAL_TMP, 'icd10cm-codes-2026.txt');
  if (fs.existsSync(existingLocal)) {
    return { txtPath: existingLocal, cleanup: true };
  }
  fs.mkdirSync(LOCAL_TMP, { recursive: true });
  const zipPath = path.join(LOCAL_TMP, 'icd10cm-2026.zip');
  console.log('Downloading official FY 2026 CDC/CMS ICD-10-CM archive...');
  execSync(
    `powershell -NoProfile -Command "Invoke-WebRequest -Uri '${CDC_ZIP_URL}' -OutFile '${zipPath}' -UseBasicParsing; Expand-Archive -Path '${zipPath}' -DestinationPath '${LOCAL_TMP}' -Force"`,
    { stdio: 'inherit' }
  );
  return { txtPath: path.join(LOCAL_TMP, 'icd10cm-codes-2026.txt'), cleanup: true };
}

function formatCode(raw) {
  if (raw.length <= 3) return raw;
  return `${raw.slice(0, 3)}.${raw.slice(3)}`;
}

function isOptometryCode(raw) {
  // Diseases of the eye and adnexa (H00-H59, incl. H35.5 hereditary dystrophies & H54 low vision/blindness)
  if (/^H[0-5][0-9]/.test(raw)) return true;
  // Congenital malformations of the eye (Q10-Q15, incl. Q14.1 retinal malformation / CHRPE)
  if (/^Q1[0-5]/.test(raw)) return true;
  // Benign, in-situ & malignant neoplasms of the eye/adnexa (choroidal nevus D31.3, melanoma C69.3, etc.)
  if (/^D31/.test(raw) || /^C69/.test(raw) || /^D092/.test(raw)) return true;
  // Ophthalmic complications of diabetes, uncomplicated DM exams, Thyroid eye disease & Albinism
  if (/^E(08|09|10|11|13)3/.test(raw) || /^E109$|^E119$|^E05|^E703/.test(raw)) return true;
  // Ocular infections (HSV ocular, HZO, viral conj/EKC, ocular toxoplasmosis, trachoma, chlamydia, Acanthamoeba)
  if (/^B005|^B023|^B30|^B580|^A71|^A740|^B601/.test(raw)) return true;
  // Ocular trauma, foreign bodies, chemical/thermal burns, orbital floor fractures, CN II/III/IV/VI injuries
  if (/^S05|^T15|^T26|^S00[12]|^S011|^S023|^S04[01234]/.test(raw)) return true;
  // Neuro-ophthalmic, vascular & systemic autoimmune/skin conditions (migraine, headache, MS, HTN, HLD, carotid, Bell's, MG, IIH, Sjogren, rosacea, lupus, RA, AS, sarcoid, GCA)
  if (/^G43|^G44|^G453|^G510|^G700|^G932|^G35$|^I10$|^E785$|^I652|^R51|^M350|^L71|^M32|^M069$|^M45|^D86|^M316/.test(raw)) return true;
  // Congenital syndromes w/ ocular manifestations (Marfan, Down)
  if (/^Q874|^Q90/.test(raw)) return true;
  // Eye-relevant Z-codes (routine exam, CL fit, high-risk meds/steroids, family hx, corneal transplant, IOL, spectacles/CL, filtering bleb)
  if (/^Z010|^Z460|^Z79899|^Z795|^Z835|^Z947|^Z961|^Z973|^Z984|^Z9883/.test(raw)) return true;
  return false;
}

function extractLaterality(desc) {
  const lower = desc.toLowerCase();
  if (lower.includes('bilateral')) return 'OU';
  const hasRight =
    /\bright eye\b/.test(lower) ||
    /\bright upper\b/.test(lower) ||
    /\bright lower\b/.test(lower) ||
    /\bright orbit\b/.test(lower) ||
    /\bright lacrimal\b/.test(lower) ||
    /\bright eyelid\b/.test(lower) ||
    /\bright choroid\b/.test(lower) ||
    /\bright retina\b/.test(lower) ||
    /\bright side\b/.test(lower) ||
    /\bright,\b/.test(lower) ||
    /\bright$/.test(lower);
  const hasLeft =
    /\bleft eye\b/.test(lower) ||
    /\bleft upper\b/.test(lower) ||
    /\bleft lower\b/.test(lower) ||
    /\bleft orbit\b/.test(lower) ||
    /\bleft lacrimal\b/.test(lower) ||
    /\bleft eyelid\b/.test(lower) ||
    /\bleft choroid\b/.test(lower) ||
    /\bleft retina\b/.test(lower) ||
    /\bleft side\b/.test(lower) ||
    /\bleft,\b/.test(lower) ||
    /\bleft$/.test(lower);
  if (hasRight && hasLeft) return 'OU';
  if (hasRight) return 'OD';
  if (hasLeft) return 'OS';
  if (lower.includes('unspecified eye') || lower.includes('unspecified side') || lower.includes('unspecified eyelid')) {
    return 'UNSPECIFIED';
  }
  return 'NA';
}

function extractSeverity(raw, desc) {
  const lower = desc.toLowerCase();
  if (/^S05/.test(raw) && lower.includes('abrasion')) return 'acute';
  if (lower.includes('proliferative')) return 'proliferative';
  if (lower.includes('nonproliferative')) {
    if (lower.includes('severe')) return 'severe';
    if (lower.includes('moderate')) return 'moderate';
    if (lower.includes('mild')) return 'mild';
    return 'nonproliferative';
  }
  if (lower.includes('indeterminate stage')) return 'indeterminate';
  if (lower.includes('severe stage') || lower.includes('severe')) return 'severe';
  if (lower.includes('moderate stage') || lower.includes('moderate')) return 'moderate';
  if (lower.includes('mild stage') || lower.includes('mild')) return 'mild';
  if (lower.includes('acute')) return 'acute';
  if (lower.includes('chronic')) return 'chronic';
  return 'unspecified';
}

function mapToFamily(raw, desc) {
  const lower = desc.toLowerCase();

  // 1. Low Vision & Blindness (H54)
  if (/^H54/.test(raw)) return 'low_vision_blindness';

  // 2. Hereditary Retinal Dystrophies (H35.5x)
  if (/^H355/.test(raw)) return 'hereditary_retinal_dystrophy';

  // 3. Ocular Oncology, Choroidal Nevus, Melanoma & CHRPE (D31, C69, D09.2, Q14.1, RPE hypertrophy)
  if (
    /^D31|^C69|^D092|^Q141/.test(raw) ||
    lower.includes('choroidal nevus') ||
    lower.includes('hypertrophy of retinal pigment') ||
    lower.includes('chrpe')
  ) {
    return 'ocular_oncology_nevus_chrpe';
  }

  // 4. Congenital Ocular Anomalies (remaining Q10-Q15, Marfan, Down)
  if (/^Q1[0-5]|^Q874|^Q90/.test(raw)) return 'congenital_ocular_anomaly';

  // 4b. Albinism -> Low Vision
  if (/^E703/.test(raw)) return 'low_vision_blindness';

  // 5. Ocular Infections (HSV, HZO, Viral Conj/EKC, Toxoplasmosis, Trachoma, Chlamydia, Acanthamoeba)
  if (/^B005|^B023|^B30|^B580|^A71|^A740|^B601/.test(raw)) return 'ocular_infection_herpes';

  // 6. Ocular Burns, Orbital Floor Fractures, Cranial Nerve II/III/IV/VI Injuries
  if (/^T26|^S023|^S04[01234]/.test(raw)) return 'ocular_burn_orbital_trauma';

  // 7. Sjogren Syndrome & Ocular Rosacea -> Dry Eye / OSD
  if (/^M350|^L71/.test(raw)) return 'dry_eye_osd';

  // 7b. Systemic autoimmune uveitis associations (Lupus, RA, AS, Sarcoidosis)
  if (/^M32|^M069$|^M45|^D86/.test(raw)) return 'anterior_uveitis';

  // 8. Neuro-Ophthalmic & Systemic (migraine, headache, MS, HTN, HLD, carotid, amaurosis fugax, Bell's palsy, myasthenia, IIH, Thyroid Eye, GCA)
  if (/^G43|^G44|^G453|^G510|^G700|^G932|^G35$|^I10$|^E785$|^I652|^R51|^E05|^M316/.test(raw)) {
    return 'neuro_ophthalmic_systemic';
  }

  // 8b. Uncomplicated diabetes exam codes (E10.9, E11.9)
  if (/^E109$|^E119$/.test(raw)) return 'diabetic_retinopathy_npdr';

  // 9. Foreign bodies (exclude "without foreign body")
  if (
    /^T15/.test(raw) ||
    (/^S05/.test(raw) && lower.includes('foreign body') && !lower.includes('without foreign body'))
  ) {
    return 'corneal_foreign_body';
  }

  // 10. Corneal abrasion & ocular trauma
  if (/^S05|^S00[12]|^S011/.test(raw)) return 'corneal_abrasion_trauma';

  // 11. Diabetic ophthalmic disease (E08-E13.3x)
  if (/^E(08|09|10|11|13)3/.test(raw)) {
    if (/^E(08|09|10|11|13)35/.test(raw)) return 'diabetic_retinopathy_pdr';
    if (lower.includes('with macular edema') && !lower.includes('without macular edema')) {
      return 'diabetic_macular_edema';
    }
    if (/^E(08|09|10|11|13)3[234]/.test(raw)) return 'diabetic_retinopathy_npdr';
    if (/^E(08|09|10|11|13)36/.test(raw)) return 'cataract';
    return 'diabetic_retinopathy_npdr';
  }

  // 12. High-risk medication monitoring (Plaquenil, systemic steroids)
  if (/^Z79899|^Z795/.test(raw)) return 'high_risk_medication';

  // 13. Routine / status Z-codes
  if (/^Z010|^Z460|^Z835|^Z947|^Z961|^Z973|^Z984|^Z9883/.test(raw)) {
    return 'routine_exam_other';
  }

  // 14. Dry eye / OSD (H04.12x, keratoconjunctivitis sicca)
  if (/^H0412/.test(raw) || lower.includes('dry eye') || lower.includes('keratoconjunctivitis sicca')) {
    return 'dry_eye_osd';
  }

  // 15. Eyelid, conjunctiva (H00-H02, H10-H11)
  if (/^H0[012]|^H10|^H11/.test(raw)) return 'conjunctivitis_blepharitis';

  // 16. Lacrimal & orbit (H04-H05)
  if (/^H04|^H05/.test(raw)) return 'general_anterior_segment';

  // 17. Cornea (H15-H18)
  if (/^H16/.test(raw) && lower.includes('keratoconjunctivitis sicca')) return 'dry_eye_osd';
  if (/^H186|^H185/.test(raw) || lower.includes('keratoconus') || lower.includes('corneal dystrophy')) {
    return 'corneal_dystrophy_keratoconus';
  }
  if (/^H16/.test(raw) && (lower.includes('erosion') || lower.includes('ulcer') || lower.includes('abrasion'))) {
    return 'corneal_abrasion_trauma';
  }
  if (/^H1[5678]/.test(raw)) return 'general_anterior_segment';

  // 18. Uveitis / Iris / Ciliary body (H20-H22)
  if (/^H2[012]/.test(raw)) return 'anterior_uveitis';

  // 19. Cataract & lens (H25-H28)
  if (/^H2[5678]/.test(raw)) return 'cataract';

  // 20. Choroid & Retina (H30-H36)
  if (/^H3532/.test(raw)) return 'amd_wet';
  if (/^H3531|^H3530|^H3536/.test(raw)) return 'amd_dry';
  if (/^H33|^H4381/.test(raw) || lower.includes('vitreous detachment') || lower.includes('retinal break') || lower.includes('retinal tear')) {
    return 'retinal_detachment_tear_pvd';
  }
  if (/^H34/.test(raw)) return 'retinal_vascular_occlusion';
  if (/^H3537|^H3534/.test(raw) || lower.includes('epiretinal') || lower.includes('macular hole') || lower.includes('macular pucker')) {
    return 'epiretinal_membrane_macular_hole';
  }
  if (/^H3[01256]/.test(raw)) return 'general_posterior_segment';

  // 21. Glaucoma (H40-H42)
  if (/^H400/.test(raw)) return 'glaucoma_suspect';
  if (/^H402/.test(raw)) return 'glaucoma_angle_closure';
  if (/^H401|^H40[3-9]|^H42/.test(raw)) return 'glaucoma_poag';

  // 22. Vitreous & globe (H43-H44)
  if (/^H43/.test(raw)) {
    if (lower.includes('detachment') || lower.includes('hemorrhage') || lower.includes('degeneration')) {
      return 'retinal_detachment_tear_pvd';
    }
    return 'general_posterior_segment';
  }
  if (/^H44/.test(raw)) return 'general_posterior_segment';

  // 23. Optic nerve (H46-H47)
  if (/^H4[67]/.test(raw)) return 'optic_neuropathy';

  // 24. Strabismus, amblyopia, eye movement (H49-H51, H530)
  if (/^H49|^H50|^H51|^H530/.test(raw)) return 'amblyopia_strabismus';

  // 25. Refractive error (H52)
  if (/^H52/.test(raw)) return 'refractive_error';

  // 26. Remaining H53-H59
  return 'routine_exam_other';
}

function main() {
  const { txtPath, cleanup } = ensureSourceFile();
  const rawContent = fs.readFileSync(txtPath, 'utf8');
  const lines = rawContent.split(/\r?\n/);

  const records = [];
  const familyCounts = {};
  let unmapped = 0;

  for (const line of lines) {
    if (!line.trim()) continue;
    const match = line.match(/^([A-Z0-9]+)\s+(.+)$/);
    if (!match) continue;
    const rawCode = match[1];
    const desc = match[2].trim();

    if (!isOptometryCode(rawCode)) continue;

    const formatted = formatCode(rawCode);
    const laterality = extractLaterality(desc);
    const severity = extractSeverity(rawCode, desc);
    const familyId = mapToFamily(rawCode, desc);

    if (!familyId) {
      unmapped++;
    } else {
      familyCounts[familyId] = (familyCounts[familyId] || 0) + 1;
    }

    records.push({
      c: formatted,
      d: desc,
      l: laterality,
      s: severity,
      f: familyId,
    });
  }

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(records), 'utf8');

  const sizeKB = (fs.statSync(OUTPUT_FILE).size / 1024).toFixed(1);
  console.log(`Ingested ${records.length} official FY 2026 CMS ICD-10-CM optometry codes -> ${OUTPUT_FILE} (${sizeKB} KB)`);
  console.log(`Unmapped codes: ${unmapped}`);
  console.log(`Total families: ${Object.keys(familyCounts).length}`);
  for (const [fam, count] of Object.entries(familyCounts).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${fam}: ${count}`);
  }

  const requiredChecks = ['S05.01XA', 'E11.3592', 'H40.1132', 'H04.123', 'H35.52', 'D31.31', 'Q14.1', 'B02.32', 'M35.01'];
  const codeSet = new Set(records.map((r) => r.c));
  for (const req of requiredChecks) {
    if (!codeSet.has(req)) {
      console.warn(`NOTE: ${req} not found verbatim (checking prefix...)`);
      const prefixMatches = records.filter((r) => r.c.startsWith(req.slice(0, 5))).slice(0, 3);
      prefixMatches.forEach((m) => console.log(`  -> ${m.c} [${m.f}] ${m.d}`));
    } else {
      const found = records.find((r) => r.c === req);
      console.log(`VERIFIED ${found.c} [${found.l} | ${found.s} | ${found.f}] -> ${found.d}`);
    }
  }

  const h54 = records.filter((r) => r.c.startsWith('H54')).slice(0, 4);
  console.log(`H54 Low Vision / Blindness total: ${records.filter((r) => r.c.startsWith('H54')).length}`);
  h54.forEach((m) => console.log(`  -> ${m.c} [${m.f}] ${m.d}`));

  if (cleanup && fs.existsSync(LOCAL_TMP)) {
    fs.rmSync(LOCAL_TMP, { recursive: true, force: true });
  }
}

main();
