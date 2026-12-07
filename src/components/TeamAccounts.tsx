import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  deleteMember,
  setMemberPassword,
  setMemberRole,
  setMemberStatus,
  type MemberAction,
} from "@/lib/team.functions";
import { MIN_PASSWORD, ROLES, canDeleteMember, type Member, type Role } from "@/lib/session";

const GROUPS = [
  { title: "Pending approval", match: (m: Member) => m.status === "pending" },
  { title: "Approved", match: (m: Member) => m.status === "approved" },
  {
    title: "Rejected / Suspended",
    match: (m: Member) => m.status === "rejected" || m.status === "suspended",
  },
];

const smallButton =
  "rounded-md border border-input bg-card px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-secondary disabled:opacity-60";

export function TeamAccounts({ members, currentUserId }: { members: Member[]; currentUserId: string }) {
  const router = useRouter();
  const changeStatus = useServerFn(setMemberStatus);
  const removeMember = useServerFn(deleteMember);
  const changePassword = useServerFn(setMemberPassword);
  const changeRole = useServerFn(setMemberRole);
  const roleMutation = useMutation({ mutationFn: changeRole });
  const [busy, setBusy] = useState<string | null>(null);
  const [passwordFor, setPasswordFor] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(id: string, text: string, work: () => Promise<unknown>) {
    setBusy(id);
    setMessage(null);
    try {
      await work();
      await router.invalidate({ sync: true });
      setMessage({ ok: true, text });
    } catch (caught) {
      setMessage({ ok: false, text: caught instanceof Error ? caught.message : "Action failed." });
    } finally {
      setBusy(null);
    }
  }

  function act(member: Member, action: MemberAction, done: string) {
    return run(member.id, `${member.full_name || member.email} ${done}.`, () =>
      changeStatus({ data: { id: member.id, action } }),
    );
  }

  function assignRole(member: Member, role: Role) {
    if (role === member.role) return;
    if (role === "Admin" && !confirm(`Make ${member.full_name || member.email} an Admin? They will have full access to orders and team accounts.`)) return;
    if (member.role === "Admin" && !confirm(`Change ${member.full_name || member.email} from Admin to ${role}? They will lose Admin access immediately.`)) return;
    return run(member.id, `${member.full_name || member.email} is now ${role}.`, () =>
      roleMutation.mutateAsync({ data: { id: member.id, role } }),
    );
  }

  return (
    <section className="panel mt-8 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <h2 className="label-caps">Team accounts</h2>
        {message && (
          <p role="status" className={`text-sm ${message.ok ? "text-primary" : "text-destructive"}`}>
            {message.text}
          </p>
        )}
      </div>
      <p className="border-b border-border px-6 py-3 text-xs text-muted-foreground">
        Admins can assign roles and add more Admins. Approve an account before selecting Admin. Your own role is protected.
      </p>
      {GROUPS.map((group) => {
        const list = members.filter(group.match);
        return (
          <div key={group.title} className="border-b border-border last:border-0">
            <h3 className="bg-secondary/40 px-6 py-2.5 text-sm font-semibold">
              {group.title} <span className="font-mono text-muted-foreground">({list.length})</span>
            </h3>
            {list.length === 0 ? (
              <p className="px-6 py-4 text-sm text-muted-foreground">No accounts here.</p>
            ) : (
              list.map((member) => {
                const isAdmin = member.role === "Admin";
                const working = busy !== null;
                const isSelf = member.id === currentUserId;
                return (
                  <div key={member.id} className="border-t border-border px-6 py-4 first:border-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {member.full_name || "Unnamed"}
                          <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                            {member.role}
                          </span>
                          {member.status === "suspended" && (
                            <span className="ml-2 text-xs font-semibold text-destructive">Suspended</span>
                          )}
                          {member.status === "rejected" && (
                            <span className="ml-2 text-xs font-semibold text-destructive">Rejected</span>
                          )}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {member.email} · joined {new Date(member.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <label className="flex items-center gap-2 text-xs font-semibold">
                        Role{isSelf ? " (you)" : ""}
                        <select
                          aria-label={`Role for ${member.email}`}
                          value={member.role}
                          disabled={working || isSelf}
                          onChange={(event) => assignRole(member, event.target.value as Role)}
                          className="rounded-md border border-input bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-ring/25 disabled:opacity-60"
                        >
                          {ROLES.map((role) => (
                            <option key={role} value={role} disabled={role === "Admin" && member.status !== "approved"}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </label>
                      {!isAdmin && (
                        <div className="flex flex-wrap gap-2">
                          {member.status !== "approved" && (
                            <button
                              disabled={working}
                              onClick={() => act(member, "approve", "approved")}
                              className={`${smallButton} border-primary/40 text-primary`}
                            >
                              Approve
                            </button>
                          )}
                          {member.status === "pending" && (
                            <button
                              disabled={working}
                              onClick={() => act(member, "reject", "rejected")}
                              className={`${smallButton} text-destructive`}
                            >
                              Reject
                            </button>
                          )}
                          {member.status === "approved" && (
                            <button
                              disabled={working}
                              onClick={() => act(member, "suspend", "suspended")}
                              className={`${smallButton} text-destructive`}
                            >
                              Suspend
                            </button>
                          )}
                          {member.status === "suspended" && (
                            <button
                              disabled={working}
                              onClick={() => act(member, "reject", "rejected")}
                              className={`${smallButton} text-destructive`}
                            >
                              Reject
                            </button>
                          )}
                          <button
                            disabled={working}
                            onClick={() => {
                              setPassword("");
                              setPasswordFor(passwordFor === member.id ? null : member.id);
                            }}
                            className={smallButton}
                          >
                            Set password
                          </button>
                          {canDeleteMember(member) && (
                            <button
                              disabled={working}
                              onClick={() => {
                                if (!confirm(`Permanently delete ${member.email}? This can't be undone.`)) return;
                                run(member.id, `${member.email} deleted.`, () =>
                                  removeMember({ data: { id: member.id } }),
                                );
                              }}
                              className={`${smallButton} border-destructive/40 text-destructive`}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    {passwordFor === member.id && (
                      <form
                        className="mt-3 flex flex-wrap items-center gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          run(member.id, `New password set for ${member.full_name || member.email}.`, () =>
                            changePassword({ data: { id: member.id, password } }),
                          ).then(() => setPasswordFor(null));
                        }}
                      >
                        <input
                          required
                          type="text"
                          minLength={MIN_PASSWORD}
                          autoComplete="off"
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder={`New password (min ${MIN_PASSWORD} characters)`}
                          aria-label={`New password for ${member.email}`}
                          className="w-72 max-w-full rounded-md border border-input bg-card px-3 py-1.5 text-sm outline-none focus:border-primary"
                        />
                        <button type="submit" disabled={working} className={smallButton}>
                          Save password
                        </button>
                        <button type="button" onClick={() => setPasswordFor(null)} className={smallButton}>
                          Cancel
                        </button>
                      </form>
                    )}
                  </div>
                );
              })
            )}
          </div>
        );
      })}
    </section>
  );
}
