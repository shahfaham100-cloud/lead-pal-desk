import { createServerFn } from "@tanstack/react-start";
import {
  MIN_PASSWORD,
  canSignUpAs,
  signInBlock,
  type Member,
  type SignupRole,
} from "./session";

export const getCurrentRole = createServerFn({ method: "GET" }).handler(async () => {
  const { readUser } = await import("./auth.server");
  const user = await readUser();
  return { role: user?.role ?? null, user };
});

type LoginRow = { user: Member; has_password: boolean; password_ok: boolean } | null;

export const signIn = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; password: string }) => ({
    email: String(data.email ?? "").trim().toLowerCase().slice(0, 200),
    password: String(data.password ?? "").slice(0, 200),
  }))
  .handler(async ({ data }) => {
    const invalid = { ok: false as const, message: "That email or password isn't right." };
    if (!data.email || !data.password) return invalid;
    const { matchesAdminPasscode, setUser } = await import("./auth.server");
    const { db, dbToken } = await import("./db.server");
    const { data: raw, error } = await db().rpc("dsx_user_login", {
      p_token: dbToken(),
      p_email: data.email,
      p_password: data.password,
    });
    if (error) throw new Error(error.message);
    const row = raw as unknown as LoginRow;
    if (!row) return invalid;
    let ok = row.password_ok;
    if (!row.has_password && row.user.role === "Admin" && matchesAdminPasscode(data.password)) {
      ok = true;
      if (data.password.length >= MIN_PASSWORD) {
        await db().rpc("dsx_user_set_password", {
          p_token: dbToken(),
          p_id: row.user.id,
          p_password: data.password,
        });
      }
    }
    if (!ok) return invalid;
    const block = signInBlock(row.user.status);
    if (block) return { ok: false as const, message: block };
    await setUser(row.user.id);
    return { ok: true as const };
  });

export const signUp = createServerFn({ method: "POST" })
  .inputValidator((data: { fullName: string; email: string; password: string; role: SignupRole }) => {
    const fullName = String(data.fullName ?? "").trim().slice(0, 100);
    const email = String(data.email ?? "").trim().toLowerCase().slice(0, 200);
    const password = String(data.password ?? "").slice(0, 200);
    if (!canSignUpAs(data.role)) throw new Error("Only Sales Agents and Vendors can create an account.");
    if (!fullName) throw new Error("Enter your full name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Enter a valid email address.");
    if (password.length < MIN_PASSWORD) {
      throw new Error(`Password must be at least ${MIN_PASSWORD} characters.`);
    }
    return { fullName, email, password, role: data.role };
  })
  .handler(async ({ data }) => {
    const { db, dbToken } = await import("./db.server");
    const { data: result, error } = await db().rpc("dsx_user_signup", {
      p_token: dbToken(),
      p_email: data.email,
      p_name: data.fullName,
      p_password: data.password,
      p_role: data.role,
    });
    if (error) throw new Error(error.message);
    if (result === "exists") {
      return { ok: false as const, message: "An account with this email already exists." };
    }
    return { ok: true as const };
  });

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  const { clearUser } = await import("./auth.server");
  await clearUser();
  return { ok: true as const };
});

export const updateMyName = createServerFn({ method: "POST" })
  .inputValidator((data: { fullName: string }) => {
    const fullName = String(data.fullName ?? "").trim().slice(0, 100);
    if (!fullName) throw new Error("Enter your full name.");
    return { fullName };
  })
  .handler(async ({ data }) => {
    const user = await (await import("./auth.server")).requireUser();
    const { db, dbToken } = await import("./db.server");
    const { error } = await db().rpc("dsx_user_set_name", {
      p_token: dbToken(),
      p_id: user.id,
      p_name: data.fullName,
    });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const changeMyPassword = createServerFn({ method: "POST" })
  .inputValidator((data: { current: string; next: string }) => {
    const current = String(data.current ?? "").slice(0, 200);
    const next = String(data.next ?? "").slice(0, 200);
    if (next.length < MIN_PASSWORD) {
      throw new Error(`New password must be at least ${MIN_PASSWORD} characters.`);
    }
    return { current, next };
  })
  .handler(async ({ data }) => {
    const { requireUser, matchesAdminPasscode } = await import("./auth.server");
    const user = await requireUser();
    const { db, dbToken } = await import("./db.server");
    const { data: checked, error } = await db().rpc("dsx_user_check_password", {
      p_token: dbToken(),
      p_id: user.id,
      p_password: data.current,
    });
    if (error) throw new Error(error.message);
    let ok = checked === true;
    if (!ok && user.role === "Admin") {
      // Admin still on the first password: no password is stored for the account yet.
      const { data: login } = await db().rpc("dsx_user_login", {
        p_token: dbToken(),
        p_email: user.email,
        p_password: data.current,
      });
      const row = login as unknown as LoginRow;
      ok = Boolean(row && !row.has_password && matchesAdminPasscode(data.current));
    }
    if (!ok) return { ok: false as const, message: "Your current password isn't right." };
    const { error: saveError } = await db().rpc("dsx_user_set_password", {
      p_token: dbToken(),
      p_id: user.id,
      p_password: data.next,
    });
    if (saveError) throw new Error(saveError.message);
    return { ok: true as const };
  });
