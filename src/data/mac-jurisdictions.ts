import type { MacJurisdiction } from '@/types/clinical';

export const MAC_JURISDICTIONS: Record<string, MacJurisdiction> = {
  noridian_je: {
    id: 'noridian_je',
    contractor: 'Noridian Healthcare Solutions',
    jurisdictionCode: 'JE',
    regionLabel: 'CA, HI, NV, AS, GU, MP',
    states: ['CA', 'HI', 'NV', 'AS', 'GU', 'MP'],
    portalUrl: 'https://med.noridianmedicare.com/',
    policyNotes: [
      {
        topic: 'OCT / SCODI (92133 / 92134)',
        codes: '92133, 92134',
        summary:
          'LCD L36234 (Ophthalmic Posterior Segment Imaging) requires medical necessity & documented interpretation. 92133 and 92134 are mutually exclusive same-day.',
      },
      {
        topic: 'Fundus Photography (92250)',
        codes: '92250',
        summary:
          'Routine screening photos are non-covered. Same-day 92250 + OCT (92133/92134) is NCCI bundled (Ind. 1); defer unless separate pathology justifies -59/-XS.',
      },
      {
        topic: 'Visual Fields (92081–92083) & Pachymetry (76514)',
        codes: '92083, 76514',
        summary:
          'Extended VF typically covered 1–2x/yr for stable glaucoma (more with documented progression). Pachymetry (76514) is generally covered once per lifetime per eye.',
      },
      {
        topic: 'Punctal Plugs (68761)',
        codes: '68761',
        summary:
          'Carries a 10-day global period. Chart must document failed conservative dry eye therapy (artificial tears/lubricants) prior to occlusion. Bill with eyelid modifiers -E1..-E4.',
      },
    ],
  },
  noridian_jf: {
    id: 'noridian_jf',
    contractor: 'Noridian Healthcare Solutions',
    jurisdictionCode: 'JF',
    regionLabel: 'AK, AZ, ID, MT, ND, OR, SD, UT, WA, WY',
    states: ['AK', 'AZ', 'ID', 'MT', 'ND', 'OR', 'SD', 'UT', 'WA', 'WY'],
    portalUrl: 'https://med.noridianmedicare.com/',
    policyNotes: [
      {
        topic: 'OCT / SCODI (92133 / 92134)',
        codes: '92133, 92134',
        summary:
          'Follows Noridian JF LCD for SCODI; separate interpretation/report with medical necessity linked to specific laterality ICD-10 is required. Do not bill 92133 + 92134 same-day.',
      },
      {
        topic: 'Fundus Photography (92250)',
        codes: '92250',
        summary:
          'Must show active retinal/optic nerve pathology; bundled with OCT same-day under NCCI Indicator 1 unless distinct diagnostic rationale is documented.',
      },
      {
        topic: 'E/M vs Eye Visit (992xx / 920xx)',
        codes: '99202–99215, 92002–92014',
        summary:
          'Append -25 to E/M or 920xx when performing same-day minor procedures (e.g., 92071, 68761, 65222) for a separately identifiable evaluation.',
      },
    ],
  },
  novitas_jh: {
    id: 'novitas_jh',
    contractor: 'Novitas Solutions',
    jurisdictionCode: 'JH',
    regionLabel: 'AR, CO, LA, MS, NM, OK, TX',
    states: ['AR', 'CO', 'LA', 'MS', 'NM', 'OK', 'TX'],
    portalUrl: 'https://www.novitas-solutions.com/',
    policyNotes: [
      {
        topic: 'Ophthalmic Imaging LCD (92133 / 92134 / 92250)',
        codes: '92133, 92134, 92250',
        summary:
          'Novitas JH enforces strict medical necessity documentation for serial OCT and fundus photos. Expect denials for same-day 92250 + 92133/92134 without compelling distinct pathology.',
      },
      {
        topic: 'Visual Fields (92081–92083)',
        codes: '92081–92083',
        summary:
          'Specify threshold type and link to specific glaucoma/optic nerve/neurologic ICD-10. Typical norm is 1–2x/yr for stable POAG.',
      },
      {
        topic: 'Punctal Plugs (68761)',
        codes: '68761',
        summary:
          '10-day global period applies. Document corneal staining/TBUT/osmolarity and failed OTC lubricants. Unrelated acute rechecks inside 10 days require modifier -24 on E/M.',
      },
    ],
  },
  novitas_jl: {
    id: 'novitas_jl',
    contractor: 'Novitas Solutions',
    jurisdictionCode: 'JL',
    regionLabel: 'DC, DE, MD, NJ, PA & Northern VA (ZIP 220–223)',
    states: ['DC', 'DE', 'MD', 'NJ', 'PA'],
    portalUrl: 'https://www.novitas-solutions.com/',
    policyNotes: [
      {
        topic: 'Northern VA Jurisdiction Exception',
        codes: 'Part B MAC',
        summary:
          'Arlington & Fairfax counties and Alexandria city (ZIP 220–223) fall under Novitas JL rather than Palmetto GBA JM for Medicare Part B.',
      },
      {
        topic: 'OCT / SCODI & Fundus Photos',
        codes: '92133, 92134, 92250',
        summary:
          'Novitas JL requires standalone interpretation/report in the chart. 92133 vs 92134 are mutually exclusive same-day (NCCI Ind. 0); stagger 92250 to avoid bundling.',
      },
      {
        topic: 'Punctal Plugs (68761) & Minor Procedures',
        codes: '68761, 92071, 65222',
        summary:
          'Use -25 on same-day E/M or 920xx. Track 68761 10-day global period carefully and apply -E1..-E4 eyelid modifiers.',
      },
    ],
  },
  first_coast_jn: {
    id: 'first_coast_jn',
    contractor: 'First Coast Service Options',
    jurisdictionCode: 'JN',
    regionLabel: 'FL, PR, VI',
    states: ['FL', 'PR', 'VI'],
    portalUrl: 'https://medicare.fcso.com/',
    policyNotes: [
      {
        topic: 'High-Scrutiny Ophthalmic Imaging',
        codes: '92133, 92134, 92250',
        summary:
          'First Coast JN audits high-utilization OCT and fundus photography claims. Always document exact pathology change or monitoring interval, and avoid same-day 92250 + OCT.',
      },
      {
        topic: 'Pachymetry (76514) & Corneal Hysteresis (92145)',
        codes: '76514, 92145',
        summary:
          'Pachymetry generally covered once per lifetime per patient for glaucoma risk stratification; verify active MAC coverage for 92145 (consider ABN if non-covered locally).',
      },
      {
        topic: 'Punctal Plugs (68761)',
        codes: '68761',
        summary:
          'Document failure of topical dry eye management and rule out active ocular surface infection/abrasion. Carries a 10-day global period.',
      },
    ],
  },
  palmetto_jj: {
    id: 'palmetto_jj',
    contractor: 'Palmetto GBA',
    jurisdictionCode: 'JJ',
    regionLabel: 'AL, GA, TN',
    states: ['AL', 'GA', 'TN'],
    portalUrl: 'https://www.palmettogba.com/',
    policyNotes: [
      {
        topic: 'SCODI / OCT Policy (92133 / 92134)',
        codes: '92133, 92134',
        summary:
          'Palmetto GBA expects clear rationale distinguishing optic nerve (92133) vs retinal (92134) imaging. Never bill both same-day on the same patient.',
      },
      {
        topic: 'Visual Fields (92083) & Gonioscopy (92020)',
        codes: '92083, 92020',
        summary:
          'Gonioscopy (92020) is separately billable with glaucoma/narrow angle diagnoses; document Shaffer/van Herick angle grading for all 4 quadrants.',
      },
      {
        topic: 'E/M vs Eye Codes & -25 Modifier',
        codes: '992xx, 920xx',
        summary:
          'Append -25 only when exam documentation stands distinctly apart from pre-procedure evaluation for 68761, 92071, or 65222.',
      },
    ],
  },
  palmetto_jm: {
    id: 'palmetto_jm',
    contractor: 'Palmetto GBA',
    jurisdictionCode: 'JM',
    regionLabel: 'NC, SC, VA (excl. NoVA), WV',
    states: ['NC', 'SC', 'VA', 'WV'],
    portalUrl: 'https://www.palmettogba.com/',
    policyNotes: [
      {
        topic: 'SCODI / OCT & Fundus Photo',
        codes: '92133, 92134, 92250',
        summary:
          'Palmetto JM applies standard CMS NCCI edits: 92133 vs 92134 cannot be unbundled same-day; stagger 92250 to a follow-up visit when OCT is performed.',
      },
      {
        topic: 'Visual Field Frequency (92083)',
        codes: '92081–92083',
        summary:
          'Typically 1–2x/yr for stable glaucoma; document clinical suspicion of progression if ordering more frequently.',
      },
      {
        topic: 'Punctal Plugs (68761)',
        codes: '68761',
        summary:
          '10-day global period; document conservative therapy failure and use eyelid modifiers -E1..-E4.',
      },
    ],
  },
  cgs_j15: {
    id: 'cgs_j15',
    contractor: 'CGS Administrators',
    jurisdictionCode: 'J15',
    regionLabel: 'KY, OH',
    states: ['KY', 'OH'],
    portalUrl: 'https://www.cgsmedicare.com/',
    policyNotes: [
      {
        topic: 'CGS Ophthalmic Diagnostics',
        codes: '92133, 92134, 92250, 92083',
        summary:
          'CGS follows CMS NCCI Indicator 0 for 92133/92134 and Indicator 1 for 92250 with OCT. Require dated physician interpretation and comparison to prior studies.',
      },
      {
        topic: 'Tear Film Diagnostics & Punctal Plugs',
        codes: '83861, 83516, 68761',
        summary:
          'Verify CLIA waiver status before billing 83861/83516. Document failed topical lubricants before billing 68761 (10-day global).',
      },
    ],
  },
  ngs_j6: {
    id: 'ngs_j6',
    contractor: 'National Government Services (NGS)',
    jurisdictionCode: 'J6',
    regionLabel: 'IL, MN, WI',
    states: ['IL', 'MN', 'WI'],
    portalUrl: 'https://www.ngsmedicare.com/',
    policyNotes: [
      {
        topic: 'NGS LCD — Ophthalmic Diagnostics',
        codes: '92133, 92134, 92250, 92083',
        summary:
          'Do not bill 92133 and 92134 together. Document medical necessity linked to specific bilateral/unilateral ICD-10 codes for all imaging.',
      },
      {
        topic: 'Minor Procedures & Global Periods',
        codes: '68761, 92071, 65222',
        summary:
          'Append -25 to E/M or 920xx for separate significant evaluation. Track 68761 10-day global period before scheduling routine follow-ups.',
      },
    ],
  },
  ngs_jk: {
    id: 'ngs_jk',
    contractor: 'National Government Services (NGS)',
    jurisdictionCode: 'JK',
    regionLabel: 'CT, MA, ME, NH, NY, RI, VT',
    states: ['CT', 'MA', 'ME', 'NH', 'NY', 'RI', 'VT'],
    portalUrl: 'https://www.ngsmedicare.com/',
    policyNotes: [
      {
        topic: 'NGS JK Ophthalmic Imaging Rules',
        codes: '92133, 92134, 92250',
        summary:
          '92133 (optic nerve) and 92134 (retina) are mutually exclusive same-day. For diabetic + glaucoma patients, stagger imaging across separate visits.',
      },
      {
        topic: 'Dry Eye & Punctal Occlusion (68761)',
        codes: '68761',
        summary:
          '10-day global period. Chart must note inadequate relief from conservative therapy and specify eyelid modifiers (-E1..-E4).',
      },
      {
        topic: 'Corneal Pachymetry (76514)',
        codes: '76514',
        summary:
          'Generally covered once per lifetime per patient for glaucoma risk evaluation; repeat requires documented corneal surgery or disease progression.',
      },
    ],
  },
  wps_j5: {
    id: 'wps_j5',
    contractor: 'WPS Government Health Administrators',
    jurisdictionCode: 'J5',
    regionLabel: 'IA, KS, MO, NE',
    states: ['IA', 'KS', 'MO', 'NE'],
    portalUrl: 'https://www.wpsgha.com/',
    policyNotes: [
      {
        topic: 'WPS J5 Ophthalmic Testing',
        codes: '92133, 92134, 92250, 92083',
        summary:
          'Separate interpretation/report with impression & plan impact required. Avoid same-day 92250 + OCT unless distinct non-overlapping pathology is documented.',
      },
      {
        topic: 'Punctal Plugs (68761) & -25 Modifier',
        codes: '68761, 92071',
        summary:
          '68761 carries a 10-day global period. Use -25 on same-day E/M or 920xx when significant separate evaluation is documented.',
      },
    ],
  },
  wps_j8: {
    id: 'wps_j8',
    contractor: 'WPS Government Health Administrators',
    jurisdictionCode: 'J8',
    regionLabel: 'IN, MI',
    states: ['IN', 'MI'],
    portalUrl: 'https://www.wpsgha.com/',
    policyNotes: [
      {
        topic: 'WPS J8 Ophthalmic Imaging & VF',
        codes: '92133, 92134, 92250, 92083',
        summary:
          'Strictly enforces NCCI bundling between 92133/92134 and 92250/OCT. Stagger multi-disease posterior segment testing across visits.',
      },
      {
        topic: 'E/M vs Eye Codes (992xx / 920xx)',
        codes: '99202–99215, 92002–92014',
        summary:
          'Document MDM elements clearly (problems addressed, data reviewed, risk) for 992xx; ensure exam elements and medical necessity meet 920xx definitions.',
      },
    ],
  },
};

export const STATE_NAME_TO_ABBR: Record<string, string> = {
  alabama: 'AL', al: 'AL',
  alaska: 'AK', ak: 'AK',
  arizona: 'AZ', az: 'AZ',
  arkansas: 'AR', ar: 'AR',
  california: 'CA', ca: 'CA',
  colorado: 'CO', co: 'CO',
  connecticut: 'CT', ct: 'CT',
  delaware: 'DE', de: 'DE',
  'district of columbia': 'DC', 'washington dc': 'DC', dc: 'DC',
  florida: 'FL', fl: 'FL',
  georgia: 'GA', ga: 'GA',
  hawaii: 'HI', hi: 'HI',
  idaho: 'ID', id: 'ID',
  illinois: 'IL', il: 'IL',
  indiana: 'IN', in: 'IN',
  iowa: 'IA', ia: 'IA',
  kansas: 'KS', ks: 'KS',
  kentucky: 'KY', ky: 'KY',
  louisiana: 'LA', la: 'LA',
  maine: 'ME', me: 'ME',
  maryland: 'MD', md: 'MD',
  massachusetts: 'MA', ma: 'MA',
  michigan: 'MI', mi: 'MI',
  minnesota: 'MN', mn: 'MN',
  mississippi: 'MS', ms: 'MS',
  missouri: 'MO', mo: 'MO',
  montana: 'MT', mt: 'MT',
  nebraska: 'NE', ne: 'NE',
  nevada: 'NV', nv: 'NV',
  'new hampshire': 'NH', nh: 'NH',
  'new jersey': 'NJ', nj: 'NJ',
  'new mexico': 'NM', nm: 'NM',
  'new york': 'NY', ny: 'NY',
  'north carolina': 'NC', nc: 'NC',
  'north dakota': 'ND', nd: 'ND',
  ohio: 'OH', oh: 'OH',
  oklahoma: 'OK', ok: 'OK',
  oregon: 'OR', or: 'OR',
  pennsylvania: 'PA', pa: 'PA',
  'puerto rico': 'PR', pr: 'PR',
  'rhode island': 'RI', ri: 'RI',
  'south carolina': 'SC', sc: 'SC',
  'south dakota': 'SD', sd: 'SD',
  tennessee: 'TN', tn: 'TN',
  texas: 'TX', tx: 'TX',
  utah: 'UT', ut: 'UT',
  vermont: 'VT', vt: 'VT',
  virginia: 'VA', va: 'VA',
  'virgin islands': 'VI', vi: 'VI',
  washington: 'WA', wa: 'WA',
  'west virginia': 'WV', wv: 'WV',
  wisconsin: 'WI', wi: 'WI',
  wyoming: 'WY', wy: 'WY',
  guam: 'GU', gu: 'GU',
  'american samoa': 'AS', as: 'AS',
  'northern mariana islands': 'MP', mp: 'MP',
};

const STATE_TO_MAC: Record<string, string> = {};
for (const mac of Object.values(MAC_JURISDICTIONS)) {
  for (const st of mac.states) {
    STATE_TO_MAC[st] = mac.id;
  }
}

/**
 * Resolves a US 3-digit ZIP prefix to a 2-letter state/territory code,
 * including the Northern Virginia Novitas JL exception (220-223).
 */
function zip3ToMacId(zip3: number): string | null {
  // Special Northern Virginia Novitas JL exception (Arlington, Fairfax, Alexandria)
  if (zip3 >= 220 && zip3 <= 223) return 'novitas_jl';
  // DC
  if (zip3 >= 200 && zip3 <= 205) return 'novitas_jl';
  // Puerto Rico / Virgin Islands
  if (zip3 >= 6 && zip3 <= 9) return 'first_coast_jn';
  // MA, RI, NH, ME, VT, CT
  if (zip3 >= 10 && zip3 <= 69) return 'ngs_jk';
  // NJ
  if (zip3 >= 70 && zip3 <= 89) return 'novitas_jl';
  // NY
  if (zip3 >= 100 && zip3 <= 149) return 'ngs_jk';
  // PA
  if (zip3 >= 150 && zip3 <= 196) return 'novitas_jl';
  // DE
  if (zip3 >= 197 && zip3 <= 199) return 'novitas_jl';
  // MD
  if (zip3 >= 206 && zip3 <= 219) return 'novitas_jl';
  // VA (non-NoVA), WV, NC, SC
  if (zip3 >= 224 && zip3 <= 299) return 'palmetto_jm';
  // GA, AL, TN
  if ((zip3 >= 300 && zip3 <= 319) || (zip3 >= 350 && zip3 <= 385) || zip3 === 398 || zip3 === 399) {
    return 'palmetto_jj';
  }
  // FL
  if (zip3 >= 320 && zip3 <= 349) return 'first_coast_jn';
  // MS
  if (zip3 >= 386 && zip3 <= 397) return 'novitas_jh';
  // KY, OH
  if (zip3 >= 400 && zip3 <= 459) return 'cgs_j15';
  // IN, MI
  if (zip3 >= 460 && zip3 <= 499) return 'wps_j8';
  // IA, NE, KS, MO
  if ((zip3 >= 500 && zip3 <= 528) || (zip3 >= 630 && zip3 <= 693)) return 'wps_j5';
  // WI, MN, IL
  if ((zip3 >= 530 && zip3 <= 567) || (zip3 >= 600 && zip3 <= 629)) return 'ngs_j6';
  // SD, ND, MT, WY, ID, UT, AZ, WA, OR, AK
  if (
    (zip3 >= 570 && zip3 <= 599) ||
    (zip3 >= 820 && zip3 <= 865) ||
    (zip3 >= 970 && zip3 <= 999)
  ) {
    return 'noridian_jf';
  }
  // LA, AR, OK, TX, CO, NM
  if ((zip3 >= 700 && zip3 <= 816) || (zip3 >= 870 && zip3 <= 885)) return 'novitas_jh';
  // NV, CA, HI, Territories
  if (zip3 >= 889 && zip3 <= 969) return 'noridian_je';
  return null;
}

export function lookupMacByLocation(input: string): {
  mac: MacJurisdiction | null;
  matchedLabel: string | null;
  isZipException?: boolean;
} {
  const cleaned = input.trim();
  if (!cleaned) return { mac: null, matchedLabel: null };

  // Check if numeric ZIP code (3-5 digits)
  const zipMatch = cleaned.match(/^(\d{3,5})/);
  if (zipMatch) {
    const zip3 = parseInt(zipMatch[1].slice(0, 3), 10);
    const macId = zip3ToMacId(zip3);
    if (macId && MAC_JURISDICTIONS[macId]) {
      const isNoVA = zip3 >= 220 && zip3 <= 223;
      return {
        mac: MAC_JURISDICTIONS[macId],
        matchedLabel: isNoVA
          ? `ZIP ${zipMatch[1]} (Northern VA exception)`
          : `ZIP ${zipMatch[1]}`,
        isZipException: isNoVA,
      };
    }
    return { mac: null, matchedLabel: null };
  }

  // Check state abbreviation or full name
  const lower = cleaned.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  const abbr = STATE_NAME_TO_ABBR[lower];
  if (abbr && STATE_TO_MAC[abbr]) {
    return {
      mac: MAC_JURISDICTIONS[STATE_TO_MAC[abbr]],
      matchedLabel: abbr,
    };
  }

  return { mac: null, matchedLabel: null };
}
