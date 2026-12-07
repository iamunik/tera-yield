import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CloudSun,
  Droplets,
  FlaskConical,
  Leaf,
  MapPin,
  Sprout,
  Zap,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Reveal } from "@/components/reveal"
import { SiteHeader } from "@/components/site-header"
import { CROP_TYPES, REGIONS } from "@/lib/yield-data"

const sampleContributions = [
  { label: "Rainfall", value: "+1.16", width: "82%", positive: true },
  { label: "Soil nutrients", value: "+0.62", width: "56%", positive: true },
  { label: "Pest infestation", value: "−0.32", width: "34%", positive: false },
]

const processSteps = [
  {
    number: "01",
    title: "Describe your field",
    text: "Add your location, crop, soil, climate and farming practices.",
    Icon: MapPin,
  },
  {
    number: "02",
    title: "Run the prediction",
    text: "Send the complete field profile to the Nigeria yield model.",
    Icon: Sprout,
  },
  {
    number: "03",
    title: "Understand the drivers",
    text: "See the factors that lift or reduce the estimated harvest.",
    Icon: BarChart3,
  },
]

const productFeatures = [
  {
    title: "Preset field scenarios",
    text: "Start with representative crop and region profiles, then tune every value.",
    Icon: Sprout,
  },
  {
    title: "Explainable AI contributions",
    text: "Read the positive and negative feature impacts behind each estimate.",
    Icon: BarChart3,
  },
  {
    title: "Nigeria-specific inputs",
    text: "Model local states, regions, soil types, rainfall and growing conditions.",
    Icon: CloudSun,
  },
  {
    title: "Instant results",
    text: "Submit a field profile and review the estimate and drivers together.",
    Icon: Zap,
  },
]

function SampleYieldCard() {
  return (
    <div className="relative mx-auto w-full max-w-[470px] lg:ml-auto">
      <div className="absolute -inset-6 rounded-[36px] bg-emerald-500/10 blur-3xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-[28px] border border-zinc-800 bg-zinc-900/95 p-5 shadow-[0_30px_100px_-50px_rgba(16,185,129,0.55)] sm:p-6">
        <div className="absolute -right-20 -top-24 size-64 rounded-full border border-emerald-300/10" aria-hidden="true" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
              <span className="size-1.5 rounded-full bg-amber-300" aria-hidden="true" />
              Sample prediction
            </div>
            <p className="mt-2 text-sm font-medium text-zinc-300">Maize · Oyo</p>
          </div>
          <Badge variant="outline" className="rounded-full border-zinc-700 bg-zinc-950/70 text-[10px] font-medium text-zinc-400">
            Illustrative
          </Badge>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-zinc-400">Projected yield</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-5xl font-semibold tracking-[-0.06em] text-white tabular-nums sm:text-6xl">4.64</span>
              <span className="text-sm font-medium text-emerald-300">t/ha</span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">Baseline yield <span className="text-zinc-300">4.37 t/ha</span></p>
          </div>
          <div
            className="size-24 shrink-0 rounded-full p-[5px] shadow-[0_0_34px_-16px_rgba(52,211,153,0.85)] sm:size-28"
            style={{ background: "conic-gradient(from 220deg, #34d399 0 72%, #27272a 72% 100%)" }}
            role="img"
            aria-label="Illustrative yield gauge at 4.64 tons per hectare"
          >
            <div className="flex size-full flex-col items-center justify-center rounded-full border border-white/5 bg-zinc-950">
              <span className="text-[9px] font-semibold uppercase tracking-widest text-zinc-400">Yield</span>
              <span className="mt-0.5 text-lg font-semibold tracking-tight text-white">4.64</span>
              <span className="text-[9px] text-zinc-400">t/ha</span>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-zinc-800 pt-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-zinc-100">What shaped it</p>
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">Feature impact</span>
          </div>
          <div className="flex flex-col gap-3.5">
            {sampleContributions.map((item) => (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                  <span className="text-zinc-400">{item.label}</span>
                  <span className={item.positive ? "font-medium text-emerald-300" : "font-medium text-rose-300"}>
                    {item.value} t/ha
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full ${item.positive ? "bg-emerald-400" : "bg-rose-400"}`}
                    style={{ width: item.width }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function TrustStrip() {
  const metrics = [
    { value: "14", label: "model inputs", Icon: FlaskConical },
    { value: String(CROP_TYPES.length), label: "Nigerian crops", Icon: Sprout },
    { value: "XAI", label: "explainable results", Icon: BarChart3 },
    { value: "Live", label: "prediction API", Icon: Zap },
  ]

  return (
    <section aria-label="TerraYield at a glance" className="border-y border-zinc-800/80 bg-zinc-900/55">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-0 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        {metrics.map(({ value, label, Icon }, index) => (
          <div
            key={label}
            className={`flex items-center gap-3 px-2 py-5 sm:px-5 sm:py-6 ${index % 2 === 0 ? "border-r border-zinc-800/70 md:border-r" : "md:border-r"} ${index > 1 ? "border-t border-zinc-800/70 md:border-t-0" : ""} ${index === metrics.length - 1 ? "md:border-r-0" : ""}`}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-lg font-semibold leading-none tracking-tight text-zinc-50 sm:text-xl">{value}</p>
              <p className="mt-1 truncate text-[10px] text-zinc-400 sm:text-xs">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-zinc-50 sm:text-4xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">{description}</p>
    </div>
  )
}

export function MarketingLandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_20%,rgba(16,185,129,0.12),transparent_38%),radial-gradient(ellipse_at_0%_75%,rgba(245,158,11,0.045),transparent_34%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] lg:gap-16 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                <span className="size-1.5 rounded-full bg-amber-300" aria-hidden="true" />
                Field intelligence · Nigeria
              </div>
              <h1 className="mt-6 text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.06em] text-white sm:text-6xl lg:text-[4.4rem]">
                Forecast the harvest before it&apos;s in the ground.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                Turn local field conditions into a clear, explainable yield outlook.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-zinc-950 transition-all hover:-translate-y-0.5 hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                >
                  Start predicting
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-5 text-sm font-semibold text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
                >
                  See how it works
                  <ArrowRight aria-hidden="true" className="size-4 text-zinc-400" />
                </Link>
              </div>
              <div className="mt-7 flex items-center gap-2 text-xs text-zinc-400">
                <Droplets aria-hidden="true" className="size-4 text-emerald-400" />
                Built around Nigeria&apos;s soil, climate and crop signals
              </div>
            </div>
            <SampleYieldCard />
          </div>
        </section>

        <TrustStrip />

        <section id="how-it-works" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading
                eyebrow="A clear process"
                title="From field inputs to confident decisions"
                description="A straightforward workflow makes each estimate easier to understand and act on."
              />
            </Reveal>
            <div className="grid gap-4 md:grid-cols-3">
              {processSteps.map(({ number, title, text, Icon }, index) => (
                <Reveal key={number} delay={index * 90}>
                  <article className="h-full rounded-[24px] border border-zinc-800 bg-zinc-900/70 p-5 transition-colors hover:border-emerald-500/30 sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-2xl border border-emerald-400/15 bg-emerald-400/10 text-emerald-300">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="font-mono text-xs font-medium tracking-widest text-zinc-400">{number}</span>
                    </div>
                    <h3 className="mt-6 text-lg font-semibold tracking-tight text-zinc-100">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 border-y border-zinc-800/80 bg-zinc-900/45 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading
                eyebrow="Built for the field"
                title="Useful detail, without the guesswork"
                description="Bring the numbers together, then see how each signal contributes to the model output."
              />
            </Reveal>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {productFeatures.map(({ title, text, Icon }, index) => (
                <Reveal key={title} delay={index * 70}>
                  <article className="h-full rounded-[22px] border border-zinc-800 bg-zinc-950/85 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/35">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-zinc-900 text-emerald-300 ring-1 ring-zinc-800">
                      <Icon aria-hidden="true" className="size-[18px]" />
                    </span>
                    <h3 className="mt-5 text-sm font-semibold text-zinc-100">{title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">{text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="crops" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <Reveal>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">Coverage</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-zinc-50 sm:text-4xl">Made for Nigeria&apos;s growing regions.</h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">Explore the crops and regions represented in the predictor.</p>
                <div className="mt-7 flex flex-wrap gap-2">
                  {REGIONS.map((region) => (
                    <Badge key={region} variant="outline" className="rounded-full border-amber-300/20 bg-amber-300/5 px-3 py-1.5 text-xs font-medium text-amber-200">
                      <MapPin data-icon="inline-start" />
                      {region}
                    </Badge>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="flex min-h-52 flex-col items-center justify-center rounded-[26px] border border-zinc-800 bg-zinc-900/65 p-5 text-center sm:p-7">
                <div className="mb-5 flex items-center justify-center gap-2 text-sm font-semibold text-zinc-200">
                  <Leaf aria-hidden="true" className="size-4 text-emerald-400" />
                  {CROP_TYPES.length} crop types
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {CROP_TYPES.map((crop) => (
                    <Badge key={crop} variant="outline" className="rounded-full border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-emerald-500/40">
                      {crop}
                    </Badge>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <Reveal>
            <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-emerald-300/15 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 px-6 py-9 sm:px-10 sm:py-11">
              <div className="pointer-events-none absolute -right-12 -top-28 size-64 rounded-full border border-emerald-100/10" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-2 -top-20 size-48 rounded-full border border-emerald-100/10" aria-hidden="true" />
              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-300">Your next season starts with a signal</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl">Ready to forecast your harvest?</h2>
                </div>
                <Link
                  href="/login"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-300 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950"
                >
                  Launch predictor
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-zinc-800 bg-zinc-950 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>Powered by the Nigeria crop yield prediction API.</p>
          <p>Use model outputs as decision support alongside local agronomic advice.</p>
        </div>
      </footer>
    </div>
  )
}
