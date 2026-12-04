import { useSession } from "@tanstack/react-start/server";
import { redirect } from "@tanstack/react-router";
import { createHash, timingSafeEqual } from "node:crypto";
import { ROLES, type CurrentUser, type Member, type Role } from "./session";

type GateSession = { userId?: string };

function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password || password.length < 32) {
    // Shows by name in hosting logs; the value itself is never logged.
    throw new Error("SESSION_SECRET is missing or shorter than 32 characters on this server.");
  }
  return {
    password,
    name: "workwear-ops",
    maxAge: 60 * 60 * 24 * 7,
    cookie: (() => {
      const secure = process.env["NODE_ENV"] !== "development";
      return {
        httpOnly: true,
        secure,
        // The preview runs inside a cross-site iframe, where Lax cookies are dropped.
        sameSite: (secure ? "none" : "lax") as "none" | "lax",
        path: "/",
      };
    })(),
  };
}

export function matches(input: string, expected: string): boolean {
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

/** The Admin's first password, used only until a password is stored for the account. */
export function matchesAdminPasscode(input: string): boolean {
  const expected = process.env["ADMIN_PASSCODE"];
  return Boolean(expected && input && matches(input, expected));
}

export async function getMember(id: string): Promise<Member | null> {
  const { db, dbToken } = await import("./db.server");
  const { data, error } = await db().rpc("dsx_user_get", { p_token: dbToken(), p_id: id });
  if (error) throw new Error(error.message);
  return (data as unknown as Member | null) ?? null;
}

/** Re-checked on every request, so suspending an account locks it out straight away. */
export async function readUser(): Promise<CurrentUser | null> {
  const session = await useSession<GateSession>(sessionConfig());
  const id = session.data.userId;
  if (!id) return null;
  const member = await getMember(id);
  if (!member || member.status !== "approved" || !ROLES.includes(member.role)) return null;
  return { id: member.id, name: member.full_name, email: member.email, role: member.role };
}

export async function setUser(userId: string): Promise<void> {
  const session = await useSession<GateSession>(sessionConfig());
  await session.update({ userId });
}

export async function clearUser(): Promise<void> {
  const session = await useSession<GateSession>(sessionConfig());
  await session.clear();
}

export async function requireUser(allowed?: Role[]): Promise<CurrentUser> {
  const user = await readUser();
  if (!user) throw redirect({ to: "/" });
  if (allowed && !allowed.includes(user.role)) throw redirect({ to: "/orders" });
  return user;
}

export async function requireRole(allowed?: Role[]): Promise<Role> {
  return (await requireUser(allowed)).role;
}
