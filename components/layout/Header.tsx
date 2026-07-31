import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-[var(--rc-border)] bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--rc-ink)] text-[13px] font-bold text-white">
            R
          </span>
          <div className="leading-none">
            <span className="block font-[family-name:var(--font-display)] text-lg tracking-tight text-[var(--rc-ink)]">
              RenovatieCheck
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--rc-muted)]">
              Rotterdam
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-[var(--rc-muted)] sm:flex">
          <span className="font-medium text-[var(--rc-ink)]">Badkamer</span>
          <span className="cursor-not-allowed opacity-45" title="Binnenkort">
            Keuken
          </span>
          <span className="cursor-not-allowed opacity-45" title="Binnenkort">
            Trap
          </span>
        </nav>

        <a
          href="#configurator"
          className="inline-flex h-9 items-center rounded-lg bg-[var(--rc-accent)] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--rc-accent-hover)]"
        >
          Start ontwerp
        </a>
      </div>
    </header>
  );
}
