import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { signOut } from "@/lib/auth.functions";
import icon from "@/assets/dsx-icon.png";
import type { CurrentUser } from "@/lib/session";
import { Button } from "@/components/ui/button";

export function AppHeader({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const doSignOut = useServerFn(signOut);
  const linkClass = "text-sm text-ink-foreground/75 transition-colors hover:text-ink-foreground";

  return (
    <header className="bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-4">
        <Link to="/orders" className="flex items-center gap-3">
          <img src={icon} alt="" width={32} height={32} className="size-8 rounded-md" />
          <span className="text-lg font-semibold">
            <span className="sm:hidden">DSX</span>
            <span className="hidden sm:inline">DSX Printing Services</span>
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-ink-foreground/55 lg:inline">
            Production Tracker
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            asChild
            variant="ghost"
            className={`h-auto p-0 hover:bg-transparent ${linkClass}`}
          >
            <Link to="/size-charts">Size Charts</Link>
          </Button>
          {user.role === "Admin" && (
            <Link to="/admin" className={linkClass}>
              Admin
            </Link>
          )}
          <Link to="/profile" className={linkClass}>
            My Profile
          </Link>
          <span className="flex items-center gap-2">
            <span className="hidden max-w-40 truncate text-sm font-semibold sm:inline">
              {user.name || user.email}
            </span>
            <span className="whitespace-nowrap rounded-full bg-ink-foreground/15 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider">
              {user.role}
            </span>
          </span>
          <button
            onClick={async () => {
              await doSignOut({});
              await router.invalidate();
              router.navigate({ to: "/", replace: true });
            }}
            className="whitespace-nowrap rounded-md border border-ink-foreground/25 px-3 py-1.5 text-sm transition-colors hover:bg-ink-foreground/10"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
