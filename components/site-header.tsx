import Link from "next/link"
import { ArrowRight, Leaf } from "lucide-react"

const navigationLinks = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Features", href: "/#features" },
  { label: "Crops", href: "/#crops" },
]

type SiteHeaderProps = {
  actionHref?: string
  actionLabel?: string
  mobileActionLabel?: string
}

export function SiteHeader({
  actionHref = "/login",
  actionLabel = "Launch predictor",
  mobileActionLabel = "Predict",
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="TerraYield home"
          className="group flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
        >
          <span className="flex size-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400 transition-colors group-hover:bg-emerald-400/15">
            <Leaf aria-hidden="true" className="size-[18px]" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-emerald-50">
            TerraYield
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="order-3 flex w-full items-center justify-center gap-1 border-t border-zinc-800/70 pt-2 lg:order-none lg:w-auto lg:flex-1 lg:justify-center lg:border-t-0 lg:pt-0"
        >
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 outline-none transition-colors hover:bg-zinc-900 hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-emerald-400/60 sm:text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div role="status" aria-label="Nigeria yield model" className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 sm:px-3">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/50 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            <span className="text-[10px] font-medium text-zinc-300 sm:text-xs">
              <span className="sm:hidden">Nigeria model</span>
              <span className="hidden sm:inline">Nigeria yield model</span>
            </span>
          </div>
          <Link
            href={actionHref}
            aria-label={actionLabel}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-400 px-3.5 text-xs font-semibold text-zinc-950 outline-none transition-colors hover:bg-emerald-300 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 sm:h-10 sm:px-4 sm:text-sm"
          >
            <span className="sm:hidden">{mobileActionLabel}</span>
            <span className="hidden sm:inline">{actionLabel}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </header>
  )
}
