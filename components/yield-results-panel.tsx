"use client"

import { useEffect, useId, useState } from "react"
import { toast } from "sonner"
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Leaf,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  TriangleAlert,
} from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { FieldForm, YieldPrediction } from "@/lib/yield-data"
import type { PredictionStatus } from "@/hooks/use-prediction"

type YieldResultsPanelProps = {
  prediction: YieldPrediction | null
  parameters: FieldForm
  status: PredictionStatus
  isLoading: boolean
  isWaking: boolean
  error: string | null
  onRetry: () => void
}

function formatYield(value: number) {
  return new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatContribution(value: number) {
  const prefix = value > 0 ? "+" : value < 0 ? "−" : ""
  return `${prefix}${formatYield(Math.abs(value))}`
}

function formatFeatureName(name: string) {
  return name
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase())
}

function getTopInfluences(contributions: Record<string, number>) {
  const entries = Object.entries(contributions)
  const strongestPositive = entries
    .filter(([, value]) => value > 0)
    .sort((first, second) => second[1] - first[1])[0]
  const strongestNegative = entries
    .filter(([, value]) => value < 0)
    .sort((first, second) => first[1] - second[1])[0]

  return {
    positive: strongestPositive
      ? { label: formatFeatureName(strongestPositive[0]), amount: strongestPositive[1] }
      : null,
    negative: strongestNegative
      ? { label: formatFeatureName(strongestNegative[0]), amount: Math.abs(strongestNegative[1]) }
      : null,
  }
}

function CountUpValue({ value }: { value: number }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(value)
      return
    }

    const startedAt = performance.now()
    const duration = 900
    let frame = 0

    function animate(now: number) {
      const progress = Math.min((now - startedAt) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setCount(value * eased)
      if (progress < 1) frame = window.requestAnimationFrame(animate)
    }

    frame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frame)
  }, [value])

  return <>{formatYield(count)}</>
}

function YieldGauge({ value }: { value: number }) {
  const gradientId = `yield-ring-${useId().replace(/:/g, "")}`
  const radius = 53
  const circumference = 2 * Math.PI * radius
  const progress = Math.max(0, Math.min(value / 10, 1))
  const offset = circumference * (1 - progress)

  return (
    <div className="relative size-28 shrink-0 sm:size-32" role="img" aria-label={`${formatYield(value)} tons per hectare on a 0 to 10 visual scale`}>
      <svg viewBox="0 0 132 132" className="size-full -rotate-90 overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a3e635" />
            <stop offset="52%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <circle cx="66" cy="66" r={radius} fill="none" stroke="#27272a" strokeWidth="8" />
        <circle
          cx="66"
          cy="66"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
          style={{ filter: "drop-shadow(0 0 8px rgba(52, 211, 153, 0.35))" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-emerald-200/70">Yield</span>
        <span className="mt-1 text-xl font-semibold tracking-tight text-white tabular-nums">{formatYield(value)}</span>
        <span className="text-[9px] font-medium text-zinc-400">t/ha</span>
      </div>
    </div>
  )
}

function ResultSkeleton({ isWaking }: { isWaking: boolean }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Loading yield prediction">
      <Card className="overflow-hidden rounded-[28px] border-0 bg-emerald-950 p-0">
        <CardContent className="p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-28 bg-white/15" />
            <Skeleton className="size-9 rounded-xl bg-white/15" />
          </div>
          <div className="mt-7 flex items-center justify-between gap-4">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-32 bg-white/15" />
              <Skeleton className="h-16 w-48 bg-white/15" />
            </div>
            <Skeleton className="size-24 rounded-full bg-white/10 sm:size-28" />
          </div>
          <Skeleton className="mt-7 h-14 w-full rounded-2xl bg-white/10" />
          {isWaking && (
            <p className="mt-4 flex items-center gap-2 text-xs leading-relaxed text-emerald-100/80">
              <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" />
              Waking up the model, this can take up to a minute on first run.
            </p>
          )}
        </CardContent>
      </Card>
      <Card className="rounded-[28px] border-border/70 bg-card">
        <CardHeader>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </CardHeader>
        <CardContent className="flex flex-col gap-5 pb-6">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-36" />
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function EmptyPrediction() {
  return (
    <Card className="relative overflow-hidden rounded-[28px] border-zinc-800 bg-zinc-900 shadow-[0_24px_70px_-48px_rgba(16,185,129,0.35)]">
      <CardContent className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden px-6 py-10 text-center sm:min-h-[460px]">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 size-72 rounded-full border border-emerald-400/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-7 size-56 rounded-full border border-emerald-400/10" />
        <div className="relative mb-6 flex size-24 items-center justify-center rounded-full border border-emerald-400/15 bg-emerald-400/5 shadow-[0_0_50px_-20px_rgba(52,211,153,0.25)]">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-emerald-400/20 bg-zinc-950 text-emerald-300">
            <Leaf aria-hidden="true" className="size-7" />
          </div>
          <span className="absolute right-2 top-3 size-2 rounded-full bg-amber-300/80" />
        </div>
        <p className="relative text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
          Field forecast
        </p>
        <h3 className="relative mt-2 text-xl font-semibold tracking-tight text-zinc-50">
          Ready when your field is
        </h3>
        <p className="relative mx-auto mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">
          Adjust parameters and click Predict to analyze yield results.
        </p>
        <div className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950/80 px-3 py-1.5 text-[10px] font-medium text-zinc-400">
          14 model inputs <span className="size-1 rounded-full bg-emerald-400" /> explainable output
        </div>
      </CardContent>
    </Card>
  )
}

function YieldHero({
  prediction,
  parameters,
}: {
  prediction: YieldPrediction
  parameters: FieldForm
}) {
  const difference = prediction.crop_yield_prediction - prediction.model_bias_intercept
  const isAboveBaseline = difference >= 0

  return (
    <Card className="relative isolate overflow-hidden rounded-[28px] border-0 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-0 text-white shadow-[0_20px_60px_-28px_rgba(6,78,59,0.65)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border border-emerald-100/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-12 size-48 rounded-full border border-emerald-100/10"
      />
      <CardContent className="relative p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-100/80">
              Projected harvest
            </p>
            <p className="mt-2 text-sm font-medium text-emerald-50/90">
              {parameters.Crop_Type} <span className="px-1 text-emerald-300/60">/</span> {parameters.State}
            </p>
          </div>
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-emerald-100">
            <Leaf aria-hidden="true" className="size-5" />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 sm:gap-5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-[3.4rem] leading-[0.92] font-semibold tracking-[-0.075em] tabular-nums sm:text-[4.25rem]">
                <CountUpValue value={prediction.crop_yield_prediction} />
              </span>
              <span className="text-sm font-medium text-emerald-100/80">t/ha</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100/75 sm:text-sm">
              Predicted crop yield per hectare
            </p>
            <p className="mt-2 text-[9px] font-medium text-emerald-100/75">Ring scale: 0–10 t/ha</p>
          </div>
          <YieldGauge value={prediction.crop_yield_prediction} />
        </div>

        <Separator className="my-6 bg-white/15" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-100/80">
              Baseline yield
            </p>
            <p className="mt-1 text-lg font-semibold tracking-tight tabular-nums">
              {formatYield(prediction.model_bias_intercept)} <span className="text-xs font-medium text-emerald-100/80">t/ha</span>
            </p>
          </div>
          <Badge
            variant="outline"
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold hover:bg-transparent",
              isAboveBaseline
                ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-100"
                : "border-rose-300/25 bg-rose-400/10 text-rose-100",
            )}
          >
            {isAboveBaseline ? (
              <ArrowUpRight data-icon="inline-start" />
            ) : (
              <ArrowDownRight data-icon="inline-start" />
            )}
            {isAboveBaseline ? "+" : "−"}{formatYield(Math.abs(difference))} vs baseline
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

function ResultActions({
  prediction,
  parameters,
}: {
  prediction: YieldPrediction
  parameters: FieldForm
}) {
  const exportData = {
    ...prediction,
    field_form: parameters,
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportData, null, 2))
      toast.success("Prediction copied")
    } catch {
      toast.error("Could not copy the prediction", {
        description: "Clipboard access is unavailable in this browser.",
      })
    }
  }

  function downloadResult() {
    const fileName = `terrayield-${parameters.State.toLowerCase().replace(/\s+/g, "-")}-${parameters.Crop_Type.toLowerCase().replace(/\s+/g, "-")}.json`
    const file = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(file)
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
    toast.success("JSON download started")
  }

  return (
    <div className="-mt-2 flex items-center justify-end gap-1">
      <Button type="button" variant="ghost" size="sm" onClick={copyResult} className="h-8 rounded-lg px-2.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100">
        <Copy data-icon="inline-start" />
        Copy result
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={downloadResult} className="h-8 rounded-lg px-2.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100">
        <Download data-icon="inline-start" />
        Download JSON
      </Button>
    </div>
  )
}

function ContributionChart({ contributions }: { contributions: Record<string, number> }) {
  const [showAll, setShowAll] = useState(false)
  const sorted = Object.entries(contributions).sort(
    (first, second) => Math.abs(second[1]) - Math.abs(first[1]),
  )
  const visible = showAll ? sorted : sorted.slice(0, 8)
  const largest = Math.max(0, ...sorted.map(([, value]) => Math.abs(value))) || 1

  if (visible.length === 0) {
    return (
      <p className="rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
        The model did not return feature contributions for this prediction.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4" aria-label="Feature contribution chart">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <span>Reduces yield</span>
        <span>Increases yield</span>
      </div>
      <div className="flex flex-col gap-4">
        {visible.map(([feature, value]) => {
          const percentage = (Math.abs(value) / largest) * 100
          const isPositive = value >= 0

          return (
            <div
              key={feature}
              tabIndex={0}
              title={`${formatFeatureName(feature)}: ${formatContribution(value)} t/ha`}
              aria-label={`${formatFeatureName(feature)}: ${formatContribution(value)} t/ha`}
              className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50"
            >
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="truncate text-xs font-medium text-foreground">
                  {formatFeatureName(feature)}
                </span>
                <span
                  className={cn(
                    "shrink-0 text-xs font-semibold tabular-nums",
                    isPositive ? "text-emerald-300" : "text-rose-300",
                  )}
                >
                  {formatContribution(value)} <span className="font-medium text-muted-foreground">t/ha</span>
                </span>
              </div>
              <div className="grid h-2 grid-cols-[1fr_1px_1fr] items-center gap-0" aria-hidden="true">
                <div className="flex h-1.5 items-center justify-end rounded-l-full bg-muted/70">
                  {!isPositive && (
                    <span
                      className="contribution-bar h-full rounded-l-full bg-rose-400"
                      data-side="negative"
                      style={{ width: `${percentage}%` }}
                    />
                  )}
                </div>
                <span className="h-3 w-px bg-border" />
                <div className="flex h-1.5 items-center justify-start rounded-r-full bg-muted/70">
                  {isPositive && (
                    <span
                      className="contribution-bar h-full rounded-r-full bg-emerald-400"
                      data-side="positive"
                      style={{ width: `${percentage}%` }}
                    />
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {sorted.length > 8 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowAll((current) => !current)}
          className="mt-1 w-fit rounded-lg px-2 text-xs text-emerald-300 hover:bg-zinc-800"
        >
          {showAll ? (
            <>
              Show fewer <ChevronUp data-icon="inline-end" />
            </>
          ) : (
            <>
              Show all {sorted.length} contributors <ChevronDown data-icon="inline-end" />
            </>
          )}
        </Button>
      )}
    </div>
  )
}

function ExplainabilityCard({ prediction }: { prediction: YieldPrediction }) {
  const influences = getTopInfluences(prediction.feature_contributions)
  const insightSentences = [
    influences.positive
      ? `${influences.positive.label} contributed the most to this prediction, increasing the expected harvest by ${formatYield(influences.positive.amount)} t/ha.`
      : null,
    influences.negative
      ? `${influences.negative.label} reduced it by ${formatYield(influences.negative.amount)} t/ha.`
      : null,
  ].filter((sentence): sentence is string => sentence !== null)
  const insight = insightSentences.join(" ") || "Feature contributions were neutral for this prediction."

  return (
    <Card className="rounded-[28px] border-zinc-800 bg-zinc-900 shadow-[0_20px_60px_-45px_rgba(16,185,129,0.25)]">
      <CardHeader className="gap-1.5 pb-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
              Explainable AI
            </p>
            <CardTitle className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-50">
              What moved the forecast?
            </CardTitle>
            <CardDescription className="mt-1 leading-relaxed text-zinc-400">
              Model contribution by feature, relative to its baseline.
            </CardDescription>
          </div>
          <Badge variant="secondary" className="mt-1 rounded-full border border-emerald-400/15 bg-emerald-400/10 px-2.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
            XAI
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <ContributionChart contributions={prediction.feature_contributions} />
        <Separator className="my-5 bg-zinc-800" />
        <Alert className="items-start gap-3 rounded-2xl border-amber-300/20 bg-amber-300/5 px-4 py-3 text-amber-100 [&>svg]:mt-0.5 [&>svg]:text-amber-300">
          <Sparkles aria-hidden="true" />
          <div>
            <AlertTitle className="text-sm font-semibold text-amber-100">
              Biggest influences
            </AlertTitle>
            <AlertDescription className="mt-1 text-sm leading-relaxed text-amber-100/75">
              {insight}
            </AlertDescription>
          </div>
        </Alert>
      </CardContent>
    </Card>
  )
}

export function YieldResultsPanel({
  prediction,
  parameters,
  status,
  isLoading,
  isWaking,
  error,
  onRetry,
}: YieldResultsPanelProps) {
  const statusLabel = {
    idle: "Ready to run",
    loading: "Predicting…",
    complete: "Complete",
    error: "Error",
  }[status]
  const statusColor = {
    idle: "border-zinc-800 bg-zinc-900 text-zinc-400",
    loading: "border-amber-300/20 bg-amber-300/10 text-amber-200",
    complete: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
    error: "border-rose-300/20 bg-rose-300/10 text-rose-200",
  }[status]

  return (
    <section aria-label="Yield prediction results" aria-live="polite" className="flex min-w-0 flex-col gap-4">
      <div className="flex items-end justify-between gap-3 px-1">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
            Yield outlook
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-50">
            Prediction &amp; insights
          </h2>
        </div>
        <Badge variant="outline" className={cn("mb-0.5 gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold", statusColor)}>
          <span
            className={cn(
              "size-1.5 rounded-full",
              status === "loading"
                ? "animate-pulse bg-amber-300"
                : status === "complete"
                  ? "bg-emerald-300"
                  : status === "error"
                    ? "bg-rose-300"
                    : "bg-zinc-500",
            )}
            aria-hidden="true"
          />
          {statusLabel}
        </Badge>
      </div>

      {isLoading ? (
        <ResultSkeleton isWaking={isWaking} />
      ) : prediction ? (
        <>
          <YieldHero prediction={prediction} parameters={parameters} />
          <ResultActions prediction={prediction} parameters={parameters} />
          <ExplainabilityCard prediction={prediction} />
        </>
      ) : error ? (
        <div className="flex flex-col gap-3">
          <Alert variant="destructive" className="rounded-2xl border-rose-400/20 bg-rose-400/5 text-rose-100">
            <TriangleAlert aria-hidden="true" className="text-rose-300" />
            <AlertTitle className="text-rose-100">We couldn&apos;t complete this prediction</AlertTitle>
            <AlertDescription className="mt-1 leading-relaxed text-rose-100/75">
              {error} Your field inputs are still here, so you can safely try again.
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="h-10 w-fit rounded-xl border-zinc-700 bg-zinc-900 px-4 text-zinc-200 hover:bg-zinc-800 hover:text-white"
          >
            <RotateCcw data-icon="inline-start" />
            Try again
          </Button>
        </div>
      ) : (
        <EmptyPrediction />
      )}
    </section>
  )
}
