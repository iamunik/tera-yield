"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { ArrowRight, Check, MapPin, Sprout, Sun } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { SiteHeader } from "@/components/site-header"
import { cn } from "@/lib/utils"
import {
  DEFAULT_YIELD_PARAMETERS,
  PRESET_SCENARIOS,
  type FieldForm,
  type YieldScenario,
} from "@/lib/yield-data"
import { YieldParametersForm } from "@/components/yield-parameters-form"
import { YieldResultsPanel } from "@/components/yield-results-panel"
import { usePrediction } from "@/hooks/use-prediction"

function ScenarioButton({
  scenario,
  isSelected,
  onSelect,
}: {
  scenario: YieldScenario
  isSelected: boolean
  onSelect: () => void
}) {
  const ScenarioIcon = scenario.id === "kano-beans" ? Sun : scenario.id === "delta-palm-oil" ? MapPin : Sprout

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(
        "group flex min-h-[76px] min-w-0 items-center gap-3 rounded-2xl border bg-zinc-900 px-3.5 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/60 hover:shadow-[0_10px_28px_-20px_rgba(16,185,129,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 sm:px-4",
        isSelected
          ? "border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/45 shadow-[0_8px_24px_-18px_rgba(16,185,129,0.45)]"
          : "border-zinc-800",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
          isSelected
            ? "bg-emerald-400/15 text-emerald-300"
            : "bg-zinc-800 text-zinc-400 group-hover:text-emerald-300",
        )}
      >
        {isSelected ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <ScenarioIcon aria-hidden="true" className="size-[18px]" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-zinc-50">
          {scenario.name}
        </span>
        <span className="mt-0.5 block truncate text-xs text-zinc-400">
          {scenario.location} <span className="px-0.5">·</span> {scenario.description}
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className={cn(
          "size-4 shrink-0 transition-all",
          isSelected ? "translate-x-0 text-emerald-300" : "-translate-x-1 text-zinc-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
        )}
      />
    </button>
  )
}

export function YieldPredictionDashboard() {
  const [formState, setFormState] = useState<FieldForm>(DEFAULT_YIELD_PARAMETERS)
  const [activeScenario, setActiveScenario] = useState<string | null>(null)
  const [autoRunOnPreset, setAutoRunOnPreset] = useState(true)
  const [flashFields, setFlashFields] = useState(false)
  const [highlightedFields, setHighlightedFields] = useState<ReadonlySet<keyof FieldForm>>(new Set())
  const [flashToken, setFlashToken] = useState(0)
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const {
    data: prediction,
    error,
    status,
    isLoading,
    isWaking,
    predict,
    reset: resetPrediction,
  } = usePrediction()

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
    }
  }, [])

  function updateParameters(patch: Partial<FieldForm>) {
    resetPrediction()
    setFormState((current) => ({ ...current, ...patch }))
    setActiveScenario(null)
  }

  async function runPrediction(nextFormState: FieldForm = formState) {
    const outcome = await predict(nextFormState)
    if (outcome === "cancelled" || !window.matchMedia("(max-width: 1279px)").matches) return

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth"
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior, block: "start" })
    })
  }

  function applyScenario(scenario: YieldScenario) {
    resetPrediction()
    const changedFields = (Object.keys(scenario.values) as (keyof FieldForm)[]).filter(
      (field) => scenario.values[field] !== formState[field],
    )
    setFormState(scenario.values)
    setActiveScenario(scenario.id)
    setHighlightedFields(new Set(changedFields))
    setFlashToken((current) => current + 1)
    setFlashFields(changedFields.length > 0)
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
    if (changedFields.length > 0) {
      flashTimerRef.current = setTimeout(() => setFlashFields(false), 900)
    }
    toast.success(`${scenario.name} loaded`)
    if (autoRunOnPreset) void runPrediction(scenario.values)
  }

  function resetForm() {
    resetPrediction()
    setFormState(DEFAULT_YIELD_PARAMETERS)
    setActiveScenario(null)
    setHighlightedFields(new Set())
    setFlashFields(false)
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <SiteHeader actionHref="/dashboard" actionLabel="Dashboard" mobileActionLabel="Dashboard" />

      <main className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-14 sm:pt-8 lg:px-8">
        <section className="relative isolate mb-7 overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 px-5 py-7 text-white shadow-[0_22px_65px_-38px_rgba(6,78,59,0.6)] sm:px-8 sm:py-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-40 size-[28rem] rounded-full border border-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-28 size-[22rem] rounded-full border border-white/5"
          />
          <div className="relative max-w-4xl">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">
              <span className="size-1.5 rounded-full bg-amber-300" aria-hidden="true" />
              Field intelligence <span className="text-emerald-400/70">/</span> Nigeria
            </div>
            <h1 className="mt-4 max-w-3xl text-[2rem] leading-[1.08] font-semibold tracking-[-0.045em] text-white sm:text-4xl lg:text-[2.75rem]">
              Forecast the harvest before it&apos;s in the ground.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/75 sm:text-base">
              Estimate yield from local climate, soil and farming practices — then see which factors are moving the result.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Badge variant="outline" className="rounded-full border-white/15 bg-zinc-950/20 px-3 py-1.5 text-xs font-medium text-emerald-50 hover:bg-zinc-950/20">
                14 model inputs
              </Badge>
              <Badge variant="outline" className="rounded-full border-white/15 bg-zinc-950/20 px-3 py-1.5 text-xs font-medium text-emerald-50 hover:bg-zinc-950/20">
                Explainable results
              </Badge>
            </div>
          </div>
        </section>

        <section aria-labelledby="scenario-heading" className="mb-7">
          <div className="mb-4 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.19em] text-emerald-400">
                Quick start
              </p>
              <h2 id="scenario-heading" className="mt-1 text-base font-semibold tracking-tight text-zinc-100">
                Start with a field scenario
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Choose a preset to fill all 14 parameters.
              </p>
            </div>
            <Field orientation="horizontal" className="w-fit items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/75 px-3.5 py-2.5">
              <FieldLabel htmlFor="auto-run-preset" className="cursor-pointer text-xs font-medium text-zinc-300">
                Run prediction when I pick a preset
              </FieldLabel>
              <Switch
                id="auto-run-preset"
                checked={autoRunOnPreset}
                onCheckedChange={(checked) => setAutoRunOnPreset(checked)}
                aria-label="Run prediction when I pick a preset"
              />
            </Field>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {PRESET_SCENARIOS.map((scenario) => (
              <ScenarioButton
                key={scenario.id}
                scenario={scenario}
                isSelected={activeScenario === scenario.id}
                onSelect={() => applyScenario(scenario)}
              />
            ))}
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)]">
          <YieldParametersForm
            formState={formState}
            isLoading={isLoading}
            flashFields={flashFields}
            flashToken={flashToken}
            highlightedFields={highlightedFields}
            onChange={updateParameters}
            onPredict={() => runPrediction(formState)}
            onReset={resetForm}
          />
          <div ref={resultsRef} className="scroll-mt-24 xl:sticky xl:top-24">
            <YieldResultsPanel
              prediction={prediction}
              parameters={formState}
              status={status}
              isLoading={isLoading}
              isWaking={isWaking}
              error={error}
              onRetry={() => runPrediction(formState)}
            />
          </div>
        </div>

        <footer className="mt-7 flex flex-col gap-1 border-t border-zinc-800 pt-4 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span>Powered by the Nigeria crop yield prediction API.</span>
          <span>Use model outputs as decision support alongside local agronomic advice.</span>
        </footer>
      </main>
    </div>
  )
}
