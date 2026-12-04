import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { changeMyPassword, getCurrentRole, updateMyName } from "@/lib/auth.functions";
import { MIN_PASSWORD } from "@/lib/session";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — DSX Printing Services" },
      { name: "description", content: "Update your name and change your password." },
      { property: "og:title", content: "My Profile — DSX Printing Services" },
      { property: "og:description", content: "Update your name and change your password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async () => {
    const { user } = await getCurrentRole();
    if (!user) throw redirect({ to: "/" });
    return { user };
  },
  component: ProfilePage,
});

const inputClass =
  "mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary";
const buttonClass =
  "rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60";

function Message({ value }: { value: { ok: boolean; text: string } | null }) {
  if (!value) return null;
  return <p className={`text-sm ${value.ok ? "text-primary" : "text-destructive"}`}>{value.text}</p>;
}

function ProfilePage() {
  const { user } = Route.useLoaderData();
  const router = useRouter();
  const saveName = useServerFn(updateMyName);
  const savePassword = useServerFn(changeMyPassword);
  const [fullName, setFullName] = useState(user.name);
  const [nameMsg, setNameMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<"name" | "password" | null>(null);

  async function onSaveName(event: React.FormEvent) {
    event.preventDefault();
    setBusy("name");
    setNameMsg(null);
    try {
      await saveName({ data: { fullName } });
      await router.invalidate();
      setNameMsg({ ok: true, text: "Name updated." });
    } catch (caught) {
      setNameMsg({ ok: false, text: caught instanceof Error ? caught.message : "Could not save." });
    } finally {
      setBusy(null);
    }
  }

  async function onSavePassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy("password");
    setPassMsg(null);
    try {
      const result = await savePassword({ data: { current, next } });
      if (result.ok) {
        setCurrent("");
        setNext("");
        setPassMsg({ ok: true, text: "Password changed." });
      } else {
        setPassMsg({ ok: false, text: result.message });
      }
    } catch (caught) {
      setPassMsg({ ok: false, text: caught instanceof Error ? caught.message : "Could not save." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="min-h-screen">
      <AppHeader user={user} />
      <main className="mx-auto max-w-2xl px-6 py-8">
        <Link to="/orders" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to orders
        </Link>
        <h1 className="mt-3 text-2xl font-bold">My Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {user.email} · <span className="font-semibold text-foreground">{user.role}</span>
        </p>

        <form onSubmit={onSaveName} className="panel mt-6 space-y-4 p-6">
          <h2 className="label-caps border-b border-border pb-3">Your details</h2>
          <label className="block">
            <span className="label-caps">Full name</span>
            <input
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className={inputClass}
            />
          </label>
          <Message value={nameMsg} />
          <button type="submit" disabled={busy === "name"} className={buttonClass}>
            {busy === "name" ? "Saving…" : "Save name"}
          </button>
        </form>

        <form onSubmit={onSavePassword} className="panel mt-6 space-y-4 p-6">
          <h2 className="label-caps border-b border-border pb-3">Change password</h2>
          <label className="block">
            <span className="label-caps">Current password</span>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="label-caps">New password</span>
            <input
              required
              type="password"
              minLength={MIN_PASSWORD}
              autoComplete="new-password"
              placeholder={`At least ${MIN_PASSWORD} characters`}
              value={next}
              onChange={(event) => setNext(event.target.value)}
              className={inputClass}
            />
          </label>
          <Message value={passMsg} />
          <button type="submit" disabled={busy === "password"} className={buttonClass}>
            {busy === "password" ? "Saving…" : "Change password"}
          </button>
        </form>
      </main>
    </div>
  );
}
