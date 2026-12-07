"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { isYieldPrediction, type FieldForm, type YieldPrediction } from "@/lib/yield-data"

export type PredictionStatus = "idle" | "loading" | "complete" | "error"
export type PredictionOutcome = "complete" | "error" | "cancelled"

function getApiError(value: unknown) {
  if (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error
  }
  return null
}

export function usePrediction() {
  const [data, setData] = useState<YieldPrediction | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<PredictionStatus>("idle")
  const [isWaking, setIsWaking] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)
  const wakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const requestSequenceRef = useRef(0)

  const clearWakeTimer = useCallback(() => {
    if (wakeTimerRef.current) {
      clearTimeout(wakeTimerRef.current)
      wakeTimerRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    requestSequenceRef.current += 1
    clearWakeTimer()
    setData(null)
    setError(null)
    setStatus("idle")
    setIsWaking(false)
  }, [clearWakeTimer])

  const predict = useCallback(
    async (fieldForm: FieldForm) => {
      controllerRef.current?.abort()
      clearWakeTimer()

      const controller = new AbortController()
      const requestSequence = requestSequenceRef.current + 1
      requestSequenceRef.current = requestSequence
      controllerRef.current = controller
      setData(null)
      setError(null)
      setStatus("loading")
      setIsWaking(false)
      wakeTimerRef.current = setTimeout(() => {
        if (requestSequenceRef.current === requestSequence) setIsWaking(true)
      }, 5_000)
      const timeoutId = setTimeout(() => controller.abort("timeout"), 90_000)

      try {
        const response = await fetch("/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fieldForm),
          signal: controller.signal,
        })
        const body: unknown = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            getApiError(body) ?? "The prediction request did not complete. Please try again.",
          )
        }
        if (!isYieldPrediction(body)) {
          throw new Error("The prediction model returned an unexpected response. Please retry.")
        }
        if (requestSequenceRef.current !== requestSequence) return "cancelled"

        setData(body)
        setStatus("complete")
        return "complete"
      } catch (requestError) {
        if (requestSequenceRef.current !== requestSequence) return "cancelled"

        if (controller.signal.reason === "timeout") {
          setError("The prediction timed out after 90 seconds. Please try again.")
        } else if (controller.signal.aborted) {
          return "cancelled"
        } else if (requestError instanceof TypeError) {
          setError("The prediction service is unreachable. Check your connection and retry.")
        } else if (requestError instanceof Error) {
          setError(requestError.message)
        } else {
          setError("Something went wrong while predicting this yield. Please try again.")
        }
        setStatus("error")
        return "error"
      } finally {
        clearTimeout(timeoutId)
        if (requestSequenceRef.current === requestSequence) {
          clearWakeTimer()
          setIsWaking(false)
          if (controllerRef.current === controller) controllerRef.current = null
        }
      }
    },
    [clearWakeTimer],
  )

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
      clearWakeTimer()
    }
  }, [clearWakeTimer])

  return {
    data,
    error,
    status,
    isLoading: status === "loading",
    isWaking,
    predict,
    reset,
  }
}
