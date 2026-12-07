"use client"

import { useEffect, useId, useState, type FormEvent } from "react"
import {
  ArrowRight,
  Bug,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  LoaderCircle,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sprout,
  TriangleAlert,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  CROP_TYPES,
  NIGERIAN_STATES,
  PEST_LEVELS,
  REGIONS,
  SOIL_TYPES,
  WEATHER_CONDITIONS,
  type FieldForm,
} from "@/lib/yield-data"

type StepId = "location" | "environment" | "practices"

type YieldParametersFormProps = {
  formState: FieldForm
  isLoading: boolean
  flashFields: boolean
  flashToken: number
  highlightedFields: ReadonlySet<keyof FieldForm>
  onChange: (patch: Partial<FieldForm>) => void
  onPredict: () => void | Promise<void>
  onReset: () => void
}

const steps: { id: StepId; title: string; hint: string }[] = [
  { id: "location", title: "Location & crop", hint: "01" },
  { id: "environment", title: "Environment", hint: "02" },
  { id: "practices", title: "Practices & risk", hint: "03" },
]

const pestStyles = {
  Low: {
    dot: "bg-emerald-400",
    icon: "text-emerald-300",
    selected: "border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30",
    detail: "Low risk",
    Icon: ShieldCheck,
  },
  Medium: {
    dot: "bg-amber-400",
    icon: "text-amber-300",
    selected: "border-amber-400 bg-amber-400/10 ring-1 ring-amber-400/25",
    detail: "Monitor",
    Icon: Bug,
  },
  High: {
    dot: "bg-rose-400",
    icon: "text-rose-300",
    selected: "border-rose-400 bg-rose-400/10 ring-1 ring-rose-400/25",
    detail: "High risk",
    Icon: TriangleAlert,
  },
} as const

function SelectField({
  id,
  label,
  value,
  options,
  highlight,
  onValueChange,
}: {
  id: string
  label: string
  value: string
  options: readonly string[]
  highlight: boolean
  onValueChange: (value: string) => void
}) {
  return (
    <Field className={cn("gap-2", highlight && "animate-preset-flash")}>
      <FieldLabel htmlFor={id} className="text-sm font-semibold text-zinc-200">
        {label}
      </FieldLabel>
      <Select
        value={value}
        onValueChange={(nextValue) => {
          if (typeof nextValue === "string") onValueChange(nextValue)
        }}
      >
        <SelectTrigger
          id={id}
          className="h-11 w-full rounded-xl border-zinc-800 bg-zinc-900 px-3.5 text-zinc-100 shadow-none focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30"
        >
          <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}

function clampToStep(value: number, min: number, max: number, step: number) {
  const clamped = Math.min(max, Math.max(min, value))
  return min + Math.round((clamped - min) / step) * step
}

function NumberSliderField({
  label,
  value,
  min,
  max,
  step,
  unit,
  highlight,
  onValueChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  highlight: boolean
  onValueChange: (value: number) => void
}) {
  const inputId = useId()
  const [draft, setDraft] = useState(String(value))

  useEffect(() => {
    setDraft(String(value))
  }, [value])

  function commitDraft() {
    const parsed = Number(draft)
    if (draft.trim() === "" || !Number.isFinite(parsed)) {
      setDraft(String(value))
      return
    }
    onValueChange(clampToStep(parsed, min, max, step))
  }

  return (
    <Field className={cn("gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/85 p-3.5", highlight && "animate-preset-flash")}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={inputId} className="text-sm font-semibold text-zinc-200">
          {label}
        </FieldLabel>
        <span className="rounded-lg border border-emerald-500/15 bg-emerald-500/10 px-2 py-1 text-xs font-semibold tabular-nums text-emerald-300">
          {value.toLocaleString("en-NG")} {unit}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Slider
          aria-label={label}
          value={[value]}
          min={min}
          max={max}
          step={step}
          onValueChange={(nextValue) => {
            const next = Array.isArray(nextValue) ? nextValue[0] : nextValue
            if (typeof next === "number") onValueChange(next)
          }}
          className="min-w-0 flex-1 py-2"
        />
        <Input
          id={inputId}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={draft}
          onChange={(event) => {
            const nextDraft = event.currentTarget.value
            setDraft(nextDraft)
            if (nextDraft.trim() === "") return
            const parsed = Number(nextDraft)
            if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
              onValueChange(clampToStep(parsed, min, max, step))
            }
          }}
          onBlur={commitDraft}
          className="h-11 w-[5.25rem] shrink-0 rounded-xl border-zinc-800 bg-zinc-950 text-right text-sm font-semibold text-zinc-100 tabular-nums focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30"
          aria-label={`${label} numeric value`}
        />
      </div>
      <div className="flex justify-between text-[10px] font-medium tracking-wide text-zinc-400">
        <span>{min.toLocaleString("en-NG")} {unit}</span>
        <span>{max.toLocaleString("en-NG")} {unit}</span>
      </div>
    </Field>
  )
}

function NumberInputField({
  label,
  value,
  min,
  max,
  unit,
  highlight,
  onValueChange,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  highlight: boolean
  onValueChange: (value: number) => void
}) {
  const inputId = useId()
  const [draft, setDraft] = useState(String(value))

  useEffect(() => {
    setDraft(String(value))
  }, [value])

  function commitDraft() {
    const parsed = Number(draft)
    if (draft.trim() === "" || !Number.isFinite(parsed)) {
      setDraft(String(value))
      return
    }
    const nextValue = Math.min(max, Math.max(min, Math.round(parsed)))
    setDraft(String(nextValue))
    onValueChange(nextValue)
  }

  return (
    <Field className={cn("gap-2", highlight && "animate-preset-flash")}>
      <FieldLabel htmlFor={inputId} className="text-sm font-semibold text-zinc-200">
        {label}
      </FieldLabel>
      <div className="relative">
        <Input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          value={draft}
          onChange={(event) => {
            const nextDraft = event.currentTarget.value
            setDraft(nextDraft)
            if (nextDraft.trim() === "") return
            const parsed = Number(nextDraft)
            if (Number.isInteger(parsed) && parsed >= min && parsed <= max) {
              onValueChange(parsed)
            }
          }}
          onBlur={commitDraft}
          className="h-11 rounded-xl border-zinc-800 bg-zinc-900 pr-14 text-sm font-semibold text-zinc-100 tabular-nums focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30"
          aria-describedby={`${inputId}-range`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground">
          {unit}
        </span>
      </div>
      <FieldDescription id={`${inputId}-range`}>
        Between {min} and {max} {unit.toLowerCase()}.
      </FieldDescription>
    </Field>
  )
}

function FieldSummary({ formState }: { formState: FieldForm }) {
  const chips = [
    { label: "State", value: formState.State },
    { label: "Crop", value: formState.Crop_Type },
    { label: "Soil", value: formState.Soil_Type },
    { label: "Rainfall", value: `${formState.Rainfall.toLocaleString("en-NG")} mm` },
    { label: "Temp", value: `${formState.Temperature}°C` },
    { label: "N-P-K", value: `${formState.N} / ${formState.P} / ${formState.K}` },
    { label: "Pest", value: formState.Pest_Infestation },
  ]

  return (
    <section aria-label="Live field summary" className="mb-5 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-400">Field summary</p>
        <span className="text-[10px] font-medium text-zinc-400">Live values</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <Badge key={chip.label} variant="outline" className="gap-1.5 rounded-lg border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[10px] font-medium text-zinc-200 sm:text-[11px]">
            <span className="text-zinc-400">{chip.label}</span>
            <span className="text-zinc-100">{chip.value}</span>
          </Badge>
        ))}
      </div>
    </section>
  )
}

export function YieldParametersForm({
  formState,
  isLoading,
  flashFields,
  flashToken,
  highlightedFields,
  onChange,
  onPredict,
  onReset,
}: YieldParametersFormProps) {
  const [currentStep, setCurrentStep] = useState<StepId>("location")
  const stepIndex = steps.findIndex((step) => step.id === currentStep)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void onPredict()
  }

  function setStep(nextStep: string) {
    if (steps.some((step) => step.id === nextStep)) {
      setCurrentStep(nextStep as StepId)
    }
  }

  return (
    <Card className="rounded-[28px] border-zinc-800 bg-zinc-950/90 shadow-[0_18px_60px_-38px_rgba(0,0,0,0.8)]">
      <CardHeader className="gap-1.5 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
              Field parameters
            </p>
            <CardTitle className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-50">
              Build your field profile
            </CardTitle>
            <CardDescription className="mt-1 max-w-md leading-relaxed text-zinc-400">
              Tune the 14 signals that shape your harvest forecast.
            </CardDescription>
          </div>
          <div className="hidden size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-emerald-300 sm:flex">
            <Sprout aria-hidden="true" className="size-5" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
        <FieldSummary formState={formState} />
        <form onSubmit={handleSubmit}>
          <Tabs value={currentStep} onValueChange={setStep}>
            <TabsList className="relative grid h-auto min-h-[52px] w-full grid-cols-3 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950 p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)] group-data-horizontal/tabs:h-auto">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-1 left-1 rounded-lg bg-emerald-500/15 transition-transform duration-300 ease-out motion-reduce:transition-none"
                style={{
                  width: "calc((100% - 0.5rem) / 3)",
                  transform: `translateX(${stepIndex * 100}%)`,
                }}
              />
              <TabsTrigger
                value="location"
                className="group relative z-10 h-auto min-h-11 flex-col gap-1 rounded-lg border border-transparent px-1.5 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white data-active:border-emerald-400/35 data-active:bg-transparent data-active:text-white data-active:shadow-none sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
              >
                <MapPin aria-hidden="true" className="size-4 text-zinc-500 transition-colors group-data-[active]:text-emerald-300" />
                <span>Location</span>
                <span aria-hidden="true" className="size-1.5 rounded-full bg-zinc-700 transition-colors group-data-[active]:bg-emerald-400" />
              </TabsTrigger>
              <TabsTrigger
                value="environment"
                className="group relative z-10 h-auto min-h-11 flex-col gap-1 rounded-lg border border-transparent px-1.5 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white data-active:border-emerald-400/35 data-active:bg-transparent data-active:text-white data-active:shadow-none sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
              >
                <CloudSun aria-hidden="true" className="size-4 text-zinc-500 transition-colors group-data-[active]:text-emerald-300" />
                <span>Environment</span>
                <span aria-hidden="true" className="size-1.5 rounded-full bg-zinc-700 transition-colors group-data-[active]:bg-emerald-400" />
              </TabsTrigger>
              <TabsTrigger
                value="practices"
                className="group relative z-10 h-auto min-h-11 flex-col gap-1 rounded-lg border border-transparent px-1.5 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white data-active:border-emerald-400/35 data-active:bg-transparent data-active:text-white data-active:shadow-none sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
              >
                <Sprout aria-hidden="true" className="size-4 text-zinc-500 transition-colors group-data-[active]:text-emerald-300" />
                <span>Practices</span>
                <span aria-hidden="true" className="size-1.5 rounded-full bg-zinc-700 transition-colors group-data-[active]:bg-emerald-400" />
              </TabsTrigger>
            </TabsList>


            <TabsContent value="location" className="mt-5">
              <div className="mb-5">
                <h3 className="text-base font-semibold tracking-tight">
                  Where is the field?
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Choose the location and crop being assessed.
                </p>
              </div>
              <FieldGroup className="flex flex-col gap-x-4 gap-y-5 sm:grid sm:grid-cols-2">
                <SelectField
                  key={`state-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("State")}
                  id="state"
                  label="State"
                  value={formState.State}
                  options={NIGERIAN_STATES}
                  onValueChange={(State) => onChange({ State: State as FieldForm["State"] })}
                />
                <SelectField
                  key={`region-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Region")}
                  id="region"
                  label="Region"
                  value={formState.Region}
                  options={REGIONS}
                  onValueChange={(Region) => onChange({ Region: Region as FieldForm["Region"] })}
                />
                <SelectField
                  key={`crop-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Crop_Type")}
                  id="crop-type"
                  label="Crop type"
                  value={formState.Crop_Type}
                  options={CROP_TYPES}
                  onValueChange={(Crop_Type) => onChange({ Crop_Type: Crop_Type as FieldForm["Crop_Type"] })}
                />
                <SelectField
                  key={`soil-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Soil_Type")}
                  id="soil-type"
                  label="Soil type"
                  value={formState.Soil_Type}
                  options={SOIL_TYPES}
                  onValueChange={(Soil_Type) => onChange({ Soil_Type: Soil_Type as FieldForm["Soil_Type"] })}
                />
              </FieldGroup>
              <div className="mt-6 flex items-center gap-2 rounded-xl bg-secondary/65 px-3.5 py-3 text-xs leading-relaxed text-secondary-foreground">
                <MapPin aria-hidden="true" className="size-4 shrink-0 text-emerald-700" />
                State and region are sent as separate model features.
              </div>
            </TabsContent>

            <TabsContent value="environment" className="mt-5">
              <div className="mb-5">
                <h3 className="text-base font-semibold tracking-tight">
                  Describe the growing conditions
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Set the local climate and soil nutrient profile.
                </p>
              </div>
              <FieldGroup className="flex flex-col gap-3 sm:grid sm:grid-cols-2">
                <NumberSliderField
                  key={`temperature-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Temperature")}
                  label="Temperature"
                  value={formState.Temperature}
                  min={15}
                  max={45}
                  step={1}
                  unit="°C"
                  onValueChange={(Temperature) => onChange({ Temperature })}
                />
                <NumberSliderField
                  key={`rainfall-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Rainfall")}
                  label="Rainfall"
                  value={formState.Rainfall}
                  min={300}
                  max={4000}
                  step={25}
                  unit="mm"
                  onValueChange={(Rainfall) => onChange({ Rainfall })}
                />
              </FieldGroup>
              <FieldSet className="mt-6 gap-3">
                <div>
                  <FieldLegend variant="label" className="text-sm font-semibold">
                    Soil nutrients
                  </FieldLegend>
                  <FieldDescription>
                    Available nitrogen, phosphorus and potassium in mg/kg.
                  </FieldDescription>
                </div>
                <FieldGroup className="flex flex-col gap-3 sm:grid sm:grid-cols-3">
                  <NumberSliderField
                    key={`nitrogen-${flashToken}`}
                    highlight={flashFields && highlightedFields.has("N")}
                    label="Nitrogen · N"
                    value={formState.N}
                    min={0}
                    max={200}
                    step={1}
                    unit="mg/kg"
                    onValueChange={(N) => onChange({ N })}
                  />
                  <NumberSliderField
                    key={`phosphorus-${flashToken}`}
                    highlight={flashFields && highlightedFields.has("P")}
                    label="Phosphorus · P"
                    value={formState.P}
                    min={0}
                    max={100}
                    step={1}
                    unit="mg/kg"
                    onValueChange={(P) => onChange({ P })}
                  />
                  <NumberSliderField
                    key={`potassium-${flashToken}`}
                    highlight={flashFields && highlightedFields.has("K")}
                    label="Potassium · K"
                    value={formState.K}
                    min={0}
                    max={120}
                    step={1}
                    unit="mg/kg"
                    onValueChange={(K) => onChange({ K })}
                  />
                </FieldGroup>
              </FieldSet>
            </TabsContent>

            <TabsContent value="practices" className="mt-5">
              <div className="mb-5">
                <h3 className="text-base font-semibold tracking-tight">
                  Add farming practices and risk
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  The final inputs help the model account for field management.
                </p>
              </div>
              <FieldGroup className="flex flex-col gap-4 sm:grid sm:grid-cols-2">
                <NumberSliderField
                  key={`fertilizer-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Fertilizer_Usage")}
                  label="Fertilizer usage"
                  value={formState.Fertilizer_Usage}
                  min={0}
                  max={500}
                  step={5}
                  unit="kg/ha"
                  onValueChange={(Fertilizer_Usage) => onChange({ Fertilizer_Usage })}
                />
                <NumberSliderField
                  key={`irrigation-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Irrigation_Usage")}
                  label="Irrigation usage"
                  value={formState.Irrigation_Usage}
                  min={0}
                  max={1000}
                  step={10}
                  unit="mm"
                  onValueChange={(Irrigation_Usage) => onChange({ Irrigation_Usage })}
                />
              </FieldGroup>
              <FieldGroup className="mt-5 flex flex-col gap-x-4 gap-y-5 sm:grid sm:grid-cols-2">
                <NumberInputField
                  key={`harvest-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Days_to_Harvest")}
                  label="Days to harvest"
                  value={formState.Days_to_Harvest}
                  min={60}
                  max={300}
                  unit="days"
                  onValueChange={(Days_to_Harvest) => onChange({ Days_to_Harvest })}
                />
                <SelectField
                  key={`weather-${flashToken}`}
                  highlight={flashFields && highlightedFields.has("Weather_Condition")}
                  id="weather-condition"
                  label="Weather condition"
                  value={formState.Weather_Condition}
                  options={WEATHER_CONDITIONS}
                  onValueChange={(Weather_Condition) => onChange({ Weather_Condition: Weather_Condition as FieldForm["Weather_Condition"] })}
                />
              </FieldGroup>
              <FieldSet className="mt-6 gap-3">
                <FieldLegend variant="label" className="text-sm font-semibold">
                  Pest infestation
                </FieldLegend>
                <FieldDescription>
                  Select the current pressure observed in the field.
                </FieldDescription>
                <FieldGroup className="flex flex-col gap-2 sm:grid sm:grid-cols-3">
                  {PEST_LEVELS.map((level) => {
                    const style = pestStyles[level]
                    const selected = formState.Pest_Infestation === level

                    return (
                      <label key={`${flashToken}-${level}`} className="cursor-pointer">
                        <input
                          type="radio"
                          name="pest-infestation"
                          value={level}
                          checked={selected}
                          onChange={() => onChange({ Pest_Infestation: level })}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            "flex min-h-[66px] items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-3 transition-all hover:border-emerald-500/40 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400/40",
                            selected && style.selected,
                            flashFields && highlightedFields.has("Pest_Infestation") && "animate-preset-flash",
                          )}
                        >
                          <span>
                            <span className="block text-sm font-semibold text-zinc-100">
                              {level}
                            </span>
                            <span className="mt-0.5 block text-xs text-zinc-400">
                              {style.detail}
                            </span>
                          </span>
                          <span className="flex items-center gap-2">
                            <style.Icon aria-hidden="true" className={cn("size-4", style.icon)} />
                            <span className={cn("size-2 rounded-full", style.dot)} />
                            {selected && <Check aria-hidden="true" className="size-3.5 text-zinc-100" />}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </FieldGroup>
              </FieldSet>
            </TabsContent>
          </Tabs>

          <div className="mt-6 flex flex-col gap-4 border-t border-zinc-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onReset}
                className="h-10 rounded-xl border-zinc-700 bg-zinc-900 px-3.5 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <RotateCcw data-icon="inline-start" />
                Reset
              </Button>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {steps.map((step, index) => (
                  <span
                    key={step.id}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      index === stepIndex
                        ? "w-6 bg-emerald-400"
                        : index < stepIndex
                          ? "w-3 bg-emerald-500/70"
                          : "w-3 bg-zinc-700",
                    )}
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-zinc-400">
                Tab {steps[stepIndex].hint} <span className="px-0.5">/</span> 03
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {stepIndex > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setCurrentStep(steps[stepIndex - 1].id)}
                  className="h-10 rounded-xl px-3 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                >
                  <ChevronLeft data-icon="inline-start" />
                  Back
                </Button>
              )}
              {stepIndex < steps.length - 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setCurrentStep(steps[stepIndex + 1].id)}
                  className="h-10 rounded-xl px-3 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                >
                  Continue
                  <ChevronRight data-icon="inline-end" />
                </Button>
              )}
              <Button
                type="submit"
                disabled={isLoading}
                aria-busy={isLoading}
                className="h-11 min-w-40 rounded-xl bg-emerald-400 px-5 font-semibold text-zinc-950 shadow-[0_8px_24px_-12px_rgba(52,211,153,0.65)] hover:bg-emerald-300"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle data-icon="inline-start" className="animate-spin" />
                    Predicting
                  </>
                ) : (
                  <>
                    Predict yield
                    <ArrowRight data-icon="inline-end" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
