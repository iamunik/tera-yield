import { NextResponse } from "next/server"
import {
  CROP_TYPES,
  NIGERIAN_STATES,
  PEST_LEVELS,
  REGIONS,
  SOIL_TYPES,
  WEATHER_CONDITIONS,
  PAYLOAD_KEYS,
  isYieldPrediction,
  type FieldForm,
} from "@/lib/yield-data"

export const maxDuration = 90

const categoricalOptions = [
  { key: "State", options: NIGERIAN_STATES },
  { key: "Region", options: REGIONS },
  { key: "Crop_Type", options: CROP_TYPES },
  { key: "Soil_Type", options: SOIL_TYPES },
  { key: "Weather_Condition", options: WEATHER_CONDITIONS },
  { key: "Pest_Infestation", options: PEST_LEVELS },
] as const

const numericLimits = [
  { key: "Temperature", min: 15, max: 45 },
  { key: "Rainfall", min: 300, max: 4000 },
  { key: "N", min: 0, max: 200 },
  { key: "P", min: 0, max: 100 },
  { key: "K", min: 0, max: 120 },
  { key: "Fertilizer_Usage", min: 0, max: 500 },
  { key: "Irrigation_Usage", min: 0, max: 1000 },
  { key: "Days_to_Harvest", min: 60, max: 300, integer: true },
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

function isValidParameters(value: unknown): value is FieldForm {
  if (!isRecord(value)) return false

  for (const category of categoricalOptions) {
    const candidate = value[category.key]
    const options: readonly string[] = category.options
    if (typeof candidate !== "string" || !options.includes(candidate)) return false
  }

  for (const rule of numericLimits) {
    const candidate = value[rule.key]
    if (
      typeof candidate !== "number" ||
      !Number.isFinite(candidate) ||
      candidate < rule.min ||
      candidate > rule.max ||
      ("integer" in rule && rule.integer && !Number.isInteger(candidate))
    ) {
      return false
    }
  }

  return true
}

function getValidationMessage(value: unknown) {
  if (!isRecord(value)) return null
  if (typeof value.detail === "string") return value.detail
  if (!Array.isArray(value.detail)) return null

  const messages = value.detail.flatMap((entry) =>
    isRecord(entry) && typeof entry.msg === "string" ? [entry.msg] : [],
  )
  return messages.length > 0 ? messages.join(" ") : null
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  if (!isValidParameters(body)) {
    return NextResponse.json(
      { error: "Check the field selections and numeric ranges, then try again." },
      { status: 400 },
    )
  }

  const payload = Object.fromEntries(
    Object.entries(PAYLOAD_KEYS).map(([formKey, apiKey]) => [
      apiKey,
      body[formKey as keyof FieldForm],
    ]),
  )

  try {
    const upstream = await fetch("https://tr-yield.onrender.com/predict", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(85_000),
    })
    const responseText = await upstream.text()
    let responseBody: unknown = null

    try {
      responseBody = responseText ? JSON.parse(responseText) : null
    } catch {
      responseBody = null
    }

    if (!upstream.ok) {
      const validationMessage = getValidationMessage(responseBody)
      const message =
        upstream.status === 422 && validationMessage
          ? `The prediction API rejected these inputs: ${validationMessage}`
          : "The prediction service returned an error. Please try again."
      return NextResponse.json(
        { error: message },
        { status: upstream.status === 422 ? 422 : 502 },
      )
    }

    if (!isYieldPrediction(responseBody)) {
      return NextResponse.json(
        { error: "The prediction service returned an unexpected response." },
        { status: 502 },
      )
    }

    return NextResponse.json(responseBody, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return NextResponse.json(
        { error: "The prediction service took too long to respond. Please retry." },
        { status: 504 },
      )
    }

    return NextResponse.json(
      { error: "The prediction service is temporarily unavailable. Check your connection and retry." },
      { status: 503 },
    )
  }
}
