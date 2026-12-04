import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getCurrentRole, signIn, signUp } from "@/lib/auth.functions";
import logo from "@/assets/dsx-logo.png";
import { MIN_PASSWORD, ROLE_DESCRIPTIONS, SIGNUP_ROLES, type SignupRole } from "@/lib/session";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DSX Printing Services — Order Portal" },
      {
        name: "description",
        content:
          "Track custom printed workwear orders from design approval to delivery. Sign in or create a team account.",
      },
      { property: "og:title", content: "DSX Printing Services — Order Portal" },
      {
        property: "og:description",
        content: "Track custom printed workwear orders from design approval to delivery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async () => {
    const { role } = await getCurrentRole();
    if (role) throw redirect({ to: "/orders" });
    return null;
  },
  component: SignInPage,
});

const inputClass =
  "mt-2 w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/25";

function SignInPage() {
  const router = useRouter();
  const doSignIn = useServerFn(signIn);
  const doSignUp = useServerFn(signUp);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<SignupRole>("Sales Agent");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  function switchMode(next: "signin" | "signup") {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signin") {
        const result = await doSignIn({ data: { email, password } });
        if (result.ok) {
          await router.invalidate();
          router.navigate({ to: "/orders" });
          return;
        }
        setError(result.message);
      } else {
        const result = await doSignUp({ data: { fullName, email, password, role } });
        if (result.ok) {
          setMode("signin");
          setPassword("");
          setNotice("Account created. You can sign in once an Admin approves it.");
        } else {
          setError(result.message);
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="panel w-full max-w-md p-8">
        <h1>
          <img src={logo} alt="DSX Printing Services" width={800} height={246} className="h-14 w-auto" />
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Production tracking for custom printed workwear — design approval to delivery.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-md bg-secondary p-1 text-sm font-semibold">
          {(["signin", "signup"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => switchMode(option)}
              className={`rounded px-3 py-2 transition-colors ${
                mode === option ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {option === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <>
              <div>
                <p className="label-caps">I am a</p>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {SIGNUP_ROLES.map((option) => (
                    <button
                      type="button"
                      key={option}
                      onClick={() => setRole(option)}
                      className={`rounded-md border p-3 text-left transition-colors ${
                        role === option
                          ? "border-primary bg-accent"
                          : "border-border bg-card hover:border-input"
                      }`}
                    >
                      <span className="block text-sm font-semibold">{option}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {ROLE_DESCRIPTIONS[option]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="label-caps">Full name</span>
                <input
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className={inputClass}
                />
              </label>
            </>
          )}
          <label className="block">
            <span className="label-caps">Email</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="label-caps">Password</span>
            <input
              required
              type="password"
              minLength={mode === "signup" ? MIN_PASSWORD : undefined}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === "signup" ? `At least ${MIN_PASSWORD} characters` : "Enter password"}
              className={inputClass}
            />
          </label>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {notice && (
            <p className="rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">{notice}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-md bg-ink px-4 py-3 text-sm font-semibold text-ink-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
          {mode === "signup" && (
            <p className="text-xs text-muted-foreground">
              New accounts stay pending until an Admin approves them.
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
