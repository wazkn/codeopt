import Link from 'next/link';
import { ArrowRight, CalendarCheck, Layers, ShieldCheck, Sparkles, Zap } from 'lucide-react';

export default function CodeOptIntroPage() {
  return (
    <div className="min-h-screen bg-[#1e1687] text-white selection:bg-fuchsia-400/40">
      {/* Cosmic Gradient Hero Section */}
      <section
        className="relative flex min-h-screen flex-col overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 15% 20%, rgba(167, 139, 250, 0.35), transparent 60%), radial-gradient(ellipse 65% 65% at 85% 75%, rgba(139, 92, 246, 0.3), transparent 55%), linear-gradient(135deg, #6E5CF6 0%, #4C36D6 50%, #2418A6 100%)',
        }}
      >
        {/* Translucent Floating 3D-Style Rings (Cosmic Background Art) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 900 700"
          className="pointer-events-none absolute -bottom-16 -right-24 h-[560px] w-[760px] opacity-90 sm:h-[680px] sm:w-[920px]"
          fill="none"
        >
          <defs>
            <linearGradient id="ringA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#6D28D9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="ringB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E9D5FF" stopOpacity="0.42" />
              <stop offset="60%" stopColor="#5B21B6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#312E81" stopOpacity="0.48" />
            </linearGradient>
            <linearGradient id="ringC" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818CF8" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#A78BFA" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Upper-right angled ring */}
          <g transform="translate(650, 290) rotate(-18)">
            <ellipse cx="0" cy="0" rx="185" ry="125" stroke="url(#ringA)" strokeWidth="38" />
            <ellipse cx="0" cy="0" rx="185" ry="125" stroke="#DDD6FE" strokeOpacity="0.22" strokeWidth="1.5" />
          </g>

          {/* Middle sweeping loop */}
          <g transform="translate(360, 520) rotate(-24)">
            <ellipse cx="0" cy="0" rx="235" ry="135" stroke="url(#ringB)" strokeWidth="44" />
            <ellipse cx="0" cy="0" rx="235" ry="135" stroke="#EDE9FE" strokeOpacity="0.18" strokeWidth="1.5" />
          </g>

          {/* Foreground tilted band */}
          <g transform="translate(520, 620) rotate(12)">
            <ellipse cx="0" cy="0" rx="205" ry="118" stroke="url(#ringC)" strokeWidth="34" />
            <ellipse cx="0" cy="0" rx="205" ry="118" stroke="#C4B5FD" strokeOpacity="0.25" strokeWidth="1.2" />
          </g>
        </svg>

        {/* Minimal Top Nav — No Sign In */}
        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#4C36D6] shadow-md">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <circle cx="12" cy="12" r="7.5" />
                <path d="M7.5 16.5L16.5 7.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-xl font-extrabold tracking-tight text-white">codeopt.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-white/85 md:flex">
            <a href="#features" className="hover:text-white transition">
              Features
            </a>
            <a href="#coverage" className="hover:text-white transition">
              Coverage
            </a>
            <Link href="/optimizer" className="hover:text-white transition">
              Optimizer
            </Link>
          </nav>

          <Link
            href="/optimizer"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F067F2] to-[#DA5CF4] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-fuchsia-500/30 hover:brightness-110 transition"
          >
            Get Started
          </Link>
        </header>

        {/* Hero Content */}
        <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pb-20 pt-8 sm:px-10">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold text-white/95 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
              No sign-in required · Official FY 2026 CMS Data
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl">
              Optometry Coding &amp;
              <br />
              Care Plans, Effortless.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-indigo-100/90 sm:text-lg">
              Instant ICD-10-CM search, Medicare MAC &amp; Vision-vs-Medical guidance,
              NCCI bundling checks, bilateral laser eye-splitting, and a clean 1-year
              follow-up timeline—all in one sleek workspace.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/optimizer"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F067F2] to-[#D946EF] px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-fuchsia-500/35 hover:brightness-110 transition"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition"
              >
                See What&apos;s Inside
              </a>
            </div>
          </div>

          {/* Crisp Floating Stat Strip */}
          <div
            id="coverage"
            className="mt-16 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {[
              { value: '3,723', label: 'FY 2026 ICD-10 Codes' },
              { value: '292', label: 'Optometry CPT / HCPCS' },
              { value: '12 MACs', label: 'LCD & Payer Guidance' },
              { value: '14 Devices', label: 'Gear & Laser Aware' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md"
              >
                <div className="text-2xl font-extrabold tracking-tight text-white">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-xs font-medium text-indigo-100/85">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </main>
      </section>

      {/* Clean Light Feature Summary Below the Fold */}
      <section id="features" className="bg-white py-20 text-slate-900">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#4C36D6]">
              Built for Modern Eye Care
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Everything you need, zero clutter.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Organized into three calm tabs so you spend seconds confirming coding, modifiers,
              global periods, and return visits—never digging through spreadsheets.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Smart Payer & MAC Engine',
                desc: 'Switch between Medicare Part B, Advantage, Commercial, Vision Plans (VSP/EyeMed), Medicaid, or Cash with instant coordination rules.',
              },
              {
                icon: Zap,
                title: 'Laser Eye-Splitting',
                desc: 'Toggle Laser Privileges for SLT/LPI/YAG and automatically see bilateral Day 0 vs. Day 11+ staging for 200% compliant reimbursement.',
              },
              {
                icon: Layers,
                title: 'All 292 Codes Checked',
                desc: 'Every T, F, 65xxx–68xxx, 765xx, 83xxx, 92xxx, 98xxx, 99xxx, A/J/S, and V-code with live NCCI bundling & global-period warnings.',
              },
              {
                icon: CalendarCheck,
                title: 'Return-Date Safety Check',
                desc: 'Pick when you want the patient back (24 hr to 12 mo) and instantly catch 10-day/90-day global collisions or acute safety gaps.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 transition hover:border-indigo-200 hover:bg-white hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-[#4C36D6]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#5B43E6] to-[#3020B8] px-7 py-7 text-white sm:flex-row">
            <div>
              <h3 className="text-lg font-bold">Ready to optimize your next visit?</h3>
              <p className="text-xs text-indigo-100/90">
                Opens immediately in your browser — no login, no setup, no database.
              </p>
            </div>
            <Link
              href="/optimizer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#F067F2] to-[#D946EF] px-7 py-3 text-sm font-bold text-white shadow-lg hover:brightness-110 transition"
            >
              Launch CodeOpt
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
