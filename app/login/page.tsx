import type { Metadata } from "next"
import { LoginPage } from "@/components/login-page"

export const metadata: Metadata = {
  title: "Sign in | TerraYield",
  description: "Continue to the TerraYield crop yield dashboard in simulation mode.",
}

export default function LoginRoute() {
  return <LoginPage />
}
