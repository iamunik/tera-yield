import type { Metadata } from "next"
import { YieldPredictionDashboard } from "@/components/yield-prediction-dashboard"

export const metadata: Metadata = {
  title: "Yield predictor | TerraYield",
  description: "Estimate Nigerian crop yields from field inputs and see the factors behind each prediction.",
}

export default function DashboardPage() {
  return <YieldPredictionDashboard />
}
