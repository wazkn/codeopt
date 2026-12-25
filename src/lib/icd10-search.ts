import rawIcd10 from '@/data/icd10-optometry.json';
import { CLINICAL_SHORTHAND_ALIASES } from '@/data/clinical-families';
import type { Icd10Entry, Icd10RawEntry } from '@/types/clinical';

export const ALL_ICD10_ENTRIES: Icd10Entry[] = (rawIcd10 as Icd10RawEntry[]).map((r) => ({
  code: r.c,
  description: r.d,
  laterality: r.l,
  severity: r.s,
  familyId: r.f,
}));

const ICD10_BY_CODE = new Map<string, Icd10Entry>(
  ALL_ICD10_ENTRIES.map((entry) => [entry.code.toUpperCase(), entry])
);

export function getIcd10ByCode(code: string): Icd10Entry | undefined {
  return ICD10_BY_CODE.get(code.toUpperCase());
}

export function searchIcd10(query: string, limit = 20): Icd10Entry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const cleanCodeQuery = q.replace(/\./g, '');
  const terms = new Set<string>([q]);

  // Expand clinical shorthand aliases (e.g., POAG, PDR, DES, AMD, KCN)
  for (const [alias, expansions] of Object.entries(CLINICAL_SHORTHAND_ALIASES)) {
    if (q === alias || q.startsWith(alias + ' ') || alias.startsWith(q)) {
      for (const exp of expansions) terms.add(exp.toLowerCase());
    }
  }

  const exactMatches: Icd10Entry[] = [];
  const prefixMatches: Icd10Entry[] = [];
  const otherMatches: Icd10Entry[] = [];

  for (const entry of ALL_ICD10_ENTRIES) {
    const codeLower = entry.code.toLowerCase();
    const codeNoDot = codeLower.replace(/\./g, '');
    const descLower = entry.description.toLowerCase();

    if (codeLower === q || codeNoDot === cleanCodeQuery) {
      exactMatches.push(entry);
      continue;
    }

    if (codeLower.startsWith(q) || codeNoDot.startsWith(cleanCodeQuery)) {
      prefixMatches.push(entry);
      continue;
    }

    let matched = false;
    for (const term of terms) {
      if (codeLower.includes(term) || descLower.includes(term)) {
        matched = true;
        break;
      }
    }

    // Multi-word AND match (e.g. "poag bilateral moderate" or "abrasion right")
    if (!matched && q.includes(' ')) {
      const words = q.split(/\s+/).filter(Boolean);
      const expandedWords = words.map((w) => {
        const exp = CLINICAL_SHORTHAND_ALIASES[w];
        return exp ? [w, ...exp.map((e) => e.toLowerCase())] : [w];
      });
      const allWordsMatch = expandedWords.every((alts) =>
        alts.some((alt) => descLower.includes(alt) || codeLower.includes(alt))
      );
      if (allWordsMatch) matched = true;
    }

    if (matched) otherMatches.push(entry);
  }

  return [...exactMatches, ...prefixMatches, ...otherMatches].slice(0, limit);
}
