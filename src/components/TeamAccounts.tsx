import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  deleteMember,
  setMemberPassword,
  setMemberStatus,
  type MemberAction,
} from "@/lib/team.functions";
import { MIN_PASSWORD, canDeleteMember, type Member } from "@/lib/session";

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

export function TeamAccounts({ members }: { members: Member[] }) {
  const router = useRouter();
  const changeStatus = useServerFn(setMemberStatus);
  const removeMember = useServerFn(deleteMember);
  const changePassword = useServerFn(setMemberPassword);
  const [busy, setBusy] = useState<string | null>(null);
  const [passwordFor, setPasswordFor] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(id: string, text: string, work: () => Promise<unknown>) {
    setBusy(id);
    setMessage(null);
    try {
      await work();
      await router.invalidate();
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

  return (
    <section className="panel mt-8 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <h2 className="label-caps">Team accounts</h2>
        {message && (
          <p className={`text-sm ${message.ok ? "text-primary" : "text-destructive"}`}>
            {message.text}
          </p>
        )}
      </div>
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
                const working = busy === member.id;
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
