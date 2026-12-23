import { SignInButton, SignUpButton } from "@lovable.dev/lovable-auth-js";
import { createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AiDisclaimer } from "@/components/ai-disclaimer";
import { BrandMark } from "@/components/brand-mark";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-info";
import { FEATURES } from "@/lib/features";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = s["error"];
    const description = s["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  beforeLoad: ({ context }) => {
    if (context.session) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: APP_NAME },
      { name: "description", content: APP_DESCRIPTION },
      { property: "og:title", content: APP_NAME },
      { property: "og:description", content: APP_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const router = useRouter();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const { data: session } = lovable.auth.useSession();
  const [buttonError, setButtonError] = useState<string | null>(null);

  // The preview can sign its owner in just after the page opens.
  useEffect(() => {
    if (session) void navigate({ to: "/dashboard" });
  }, [session, navigate]);

  const authProps = {
    client: lovable.auth,
    callbackURL: "/dashboard",
    errorCallbackURL: "/",
    locale: "en",
    onSignedIn: () => {
      void router.invalidate();
    },
    onError: (e: Error) => setButtonError(e.message),
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="bg-hero px-6 py-10 text-navy-foreground sm:px-12 lg:py-16">
        <div className="mx-auto flex h-full max-w-lg flex-col justify-center">
          <div className="flex items-center gap-3">
            <BrandMark className="size-10" />
            <p className="font-display text-sm font-semibold uppercase tracking-wider opacity-80">AI productivity suite</p>
          </div>
          <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">{APP_NAME}</h1>
          <p className="mt-4 text-base opacity-85">{APP_DESCRIPTION}</p>
          <ul className="mt-8 space-y-4">
            {FEATURES.map((f) => (
              <li key={f.url} className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-navy-foreground/10">
                  <f.icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{f.title}</span>
                  <span className="block text-sm opacity-75">{f.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex items-center bg-background px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <h2 className="text-2xl font-bold text-foreground">Welcome</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to open your dashboard. Your tasks are private to your account.
          </p>

          {search.error ? (
            <Alert variant="destructive" className="mt-6" role="alert">
              <AlertTitle>Sign-in did not complete</AlertTitle>
              <AlertDescription>{search.error_description ?? "Please try signing in again."}</AlertDescription>
            </Alert>
          ) : null}

          <div className="mt-6 grid gap-3">
            <SignInButton {...authProps}>
              <Button size="lg" className="w-full">
                Sign in
              </Button>
            </SignInButton>
            <SignUpButton {...authProps}>
              <Button size="lg" variant="outline" className="w-full">
                Create account
              </Button>
            </SignUpButton>
          </div>
          {buttonError ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {buttonError}
            </p>
          ) : null}

          <AiDisclaimer className="mt-8 rounded-lg border bg-card p-4" />
        </div>
      </section>
    </div>
  );
}
