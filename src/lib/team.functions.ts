import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MIN_PASSWORD, ROLES, canDeleteMember, roleChangeBlock, type Member } from "./session";

const ACTIONS = { approve: "approved", reject: "rejected", suspend: "suspended" } as const;
export type MemberAction = keyof typeof ACTIONS;

async function adminTarget(id: string) {
  const { requireUser, getMember } = await import("./auth.server");
  await requireUser(["Admin"]);
  const member = await getMember(id);
  if (!member) throw new Error("Account not found.");
  if (member.role === "Admin") throw new Error("Admin accounts can't be changed here.");
  return member;
}

export const listTeam = createServerFn({ method: "GET" }).handler(async () => {
  await (await import("./auth.server")).requireUser(["Admin"]);
  const { db, dbToken } = await import("./db.server");
  const { data, error } = await db().rpc("dsx_user_list", { p_token: dbToken() });
  if (error) throw new Error(error.message);
  return { members: (data ?? []) as unknown as Member[] };
});

export const setMemberRole = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid(), role: z.enum(ROLES) }).parse(data))
  .handler(async ({ data }) => {
    const { requireUser, getMember } = await import("./auth.server");
    const actor = await requireUser(["Admin"]);
    const member = await getMember(data.id);
    if (!member) throw new Error("Account not found.");
    const block = roleChangeBlock({ ...actor, status: "approved" }, member, data.role);
    if (block) throw new Error(block);
    const { db, dbToken } = await import("./db.server");
    const { error } = await db().rpc("dsx_user_set_role", {
      p_token: dbToken(),
      p_actor_id: actor.id,
      p_id: data.id,
      p_role: data.role,
    });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const setMemberStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; action: MemberAction }) => {
    if (!(data.action in ACTIONS)) throw new Error("Unknown action");
    return { id: String(data.id), action: data.action };
  })
  .handler(async ({ data }) => {
    await adminTarget(data.id);
    const { db, dbToken } = await import("./db.server");
    const { error } = await db().rpc("dsx_user_set_status", {
      p_token: dbToken(),
      p_id: data.id,
      p_status: ACTIONS[data.action],
    });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const deleteMember = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => ({ id: String(data.id) }))
  .handler(async ({ data }) => {
    const member = await adminTarget(data.id);
    if (!canDeleteMember(member)) throw new Error("Only rejected or suspended accounts can be deleted.");
    const { db, dbToken } = await import("./db.server");
    const { error } = await db().rpc("dsx_user_delete", { p_token: dbToken(), p_id: data.id });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const setMemberPassword = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; password: string }) => {
    const password = String(data.password ?? "").slice(0, 200);
    if (password.length < MIN_PASSWORD) {
      throw new Error(`Password must be at least ${MIN_PASSWORD} characters.`);
    }
    return { id: String(data.id), password };
  })
  .handler(async ({ data }) => {
    await adminTarget(data.id);
    const { db, dbToken } = await import("./db.server");
    const { error } = await db().rpc("dsx_user_set_password", {
      p_token: dbToken(),
      p_id: data.id,
      p_password: data.password,
    });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
