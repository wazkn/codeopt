import React from 'react';
import { Scale } from 'lucide-react';

export function ComplianceFooter() {
  return (
    <footer className="mt-8 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
          <Scale className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-semibold text-slate-800">
              Clinical &amp; Coding Decision-Support Disclaimer
            </p>
            <p>
              CodeOpt is an educational and workflow decision-support tool built using public FY
              2026 CDC/CMS ICD-10-CM codes, published CMS NCCI concepts, MAC jurisdiction mappings,
              and summarized AOA/AAO Preferred Practice Guideline principles. Dollar figures are
              illustrative national non-facility Medicare estimates and are not fee guarantees.
              Final diagnosis selection, medical necessity documentation, modifier usage, payer
              policy verification (including active LCDs/Articles &amp; commercial contracts), and
              claim submission responsibility rest solely with the treating clinician and certified
              medical biller. CPT&reg; is a registered trademark of the American Medical
              Association.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
