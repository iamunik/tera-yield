"use client"

import { useRouter } from "next/navigation"
import type { FormEvent } from "react"
import { ArrowRight, Check, KeyRound, Leaf } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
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
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function LoginPage() {
  const router = useRouter()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <SiteHeader actionHref="/" actionLabel="Back to home" mobileActionLabel="Home" />
      <main className="relative isolate mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl items-center gap-8 overflow-hidden px-4 py-6 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-16 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-1/4 -z-10 size-[34rem] rounded-full bg-emerald-500/8 blur-3xl"
        />
        <section className="order-last max-w-2xl lg:order-first">
          <Badge variant="outline" className="rounded-full border-amber-300/20 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200">
            Simulation mode
          </Badge>
          <h1 className="mt-6 text-4xl leading-[1.03] font-semibold tracking-[-0.055em] text-zinc-50 sm:text-5xl lg:text-6xl">
            Your field picture, one step away.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Continue to your Nigeria yield workspace to set field conditions and understand what is shaping the forecast.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Leaf aria-hidden="true" className="size-5" />
              </span>
              <span className="text-sm font-medium text-zinc-200">Nigeria-focused crop inputs</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <KeyRound aria-hidden="true" className="size-5" />
              </span>
              <span className="text-sm font-medium text-zinc-200">No account check in this demo</span>
            </div>
          </div>
        </section>

        <Card className="order-first w-full rounded-[28px] border-zinc-800 bg-zinc-900/95 shadow-[0_30px_100px_-55px_rgba(16,185,129,0.5)] lg:order-last">
          <CardHeader className="gap-2 p-6 sm:p-7">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
              Field access
            </p>
            <CardTitle className="text-2xl font-semibold tracking-tight text-zinc-50">
              Sign in to TerraYield
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed text-zinc-400">
              This is a login simulation. Any values work and nothing is stored.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-6 sm:px-7 sm:pb-7">
            <form onSubmit={handleSubmit}>
              <FieldGroup className="flex flex-col gap-5">
                <Field className="gap-2">
                  <FieldLabel htmlFor="login-identity" className="text-sm font-medium text-zinc-200">
                    Email or username
                  </FieldLabel>
                  <Input
                    id="login-identity"
                    name="identity"
                    type="text"
                    autoComplete="username"
                    placeholder="Anything you like"
                    className="h-11 rounded-xl border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30"
                  />
                </Field>
                <Field className="gap-2">
                  <FieldLabel htmlFor="login-password" className="text-sm font-medium text-zinc-200">
                    Password
                  </FieldLabel>
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Any password works"
                    className="h-11 rounded-xl border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30"
                  />
                  <FieldDescription id="login-simulation-note" className="text-xs text-zinc-400">
                    Demo only: you can leave both fields blank or enter any values.
                  </FieldDescription>
                </Field>
              </FieldGroup>
              <Button
                type="submit"
                className="mt-6 h-11 w-full rounded-xl bg-emerald-400 px-5 font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 focus-visible:ring-emerald-300/60"
              >
                Continue to dashboard
                <ArrowRight data-icon="inline-end" />
              </Button>
            </form>
            <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11px] text-zinc-500">
              <Check aria-hidden="true" className="size-3.5 text-emerald-400" />
              No credentials are verified or saved.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
