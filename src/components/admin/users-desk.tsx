"use client";

import { changeOwnPasswordAction, createUserAction, deleteUserAction, setUserPasswordAction, setUserRoleAction, type UserFormState } from "@/app/admin/users/actions";
import { Tip } from "@/components/admin/tip";
import { dangerButton, ErrorNote, fieldClass, panelBody, panelClass, panelHeading, primaryButton, secondaryButton } from "@/components/admin/ui";
import { useActionState } from "react";

type Profile = { id: string; name: string; email: string; role: "admin" | "contributor" };

const empty: UserFormState = {};

export function UsersDesk({
  currentId,
  envAdmin,
  admin,
  users,
  adminCount,
}: {
  currentId: string;
  envAdmin: boolean;
  admin: boolean;
  users: Profile[];
  adminCount: number;
}) {
  return (
    <div className="grid max-w-3xl gap-6">
      <OwnPassword envAdmin={envAdmin} />
      {admin ? (
        <>
          <ul className="grid gap-4">
            {users.length === 0 ? <li className="rounded-3xl border border-line bg-card px-5 py-4 text-sm text-muted">No people yet. Add the first person below.</li> : null}
            {users.map((user) => (
              <li key={user.id}>
                <UserRow user={user} self={user.id === currentId} lastAdmin={user.role === "admin" && adminCount <= 1} />
              </li>
            ))}
          </ul>
          <AddUser needsAdmin={adminCount === 0} />
        </>
      ) : null}
    </div>
  );
}

function OwnPassword({ envAdmin }: { envAdmin: boolean }) {
  const [state, action, pending] = useActionState(changeOwnPasswordAction, empty);
  if (envAdmin) return null;
  return (
    <section className={panelClass}>
      <h2 className={panelHeading}>
        Your password
        <Tip text="At least 8 characters. Other browsers signed in as you will need this password." />
      </h2>
      <form action={action} className={panelBody}>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <label className="block text-sm">
          Current password
          <input type="password" name="current" required autoComplete="current-password" className={fieldClass} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            New password
            <input type="password" name="password" required minLength={8} autoComplete="new-password" className={fieldClass} />
          </label>
          <label className="block text-sm">
            Type it again
            <input type="password" name="confirm" required minLength={8} autoComplete="new-password" className={fieldClass} />
          </label>
        </div>
        <div>
          <button type="submit" className={primaryButton} disabled={pending}>
            {pending ? "Saving…" : "Change password"}
          </button>
        </div>
      </form>
    </section>
  );
}

function UserRow({ user, self, lastAdmin }: { user: Profile; self: boolean; lastAdmin: boolean }) {
  const [roleState, roleAction, rolePending] = useActionState(setUserRoleAction, empty);
  const [passwordState, passwordAction, passwordPending] = useActionState(setUserPasswordAction, empty);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteUserAction, empty);
  return (
    <article className="rounded-3xl border border-line bg-card px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl tracking-tight text-forest">
            {user.name}
            {self ? (
              <span className="ml-2 align-middle text-xs font-sans font-medium uppercase tracking-[0.14em] text-moss">
                You
                <Tip text="Change this password in Your password, above." />
              </span>
            ) : null}
          </h2>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
        </div>
        <form action={roleAction} className="flex items-center gap-2">
          <input type="hidden" name="id" value={user.id} />
          <label className="text-sm">
            <span className="sr-only">Role for {user.name}</span>
            <select name="role" defaultValue={user.role} disabled={lastAdmin} className="rounded-full border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-pine disabled:opacity-60">
              <option value="admin">Admin</option>
              <option value="contributor">Contributor</option>
            </select>
          </label>
          {lastAdmin ? null : (
            <button type="submit" className={secondaryButton} disabled={rolePending}>
              {rolePending ? "Saving…" : "Save role"}
            </button>
          )}
        </form>
      </div>
      {lastAdmin ? <p className="mt-2 text-sm text-forest">Role <Tip text="The studio needs one admin, so this role stays admin." /></p> : null}
      {roleState.error ? <div className="mt-3"><ErrorNote>{roleState.error}</ErrorNote></div> : null}
      {self ? null : (
        <form action={passwordAction} className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <input type="hidden" name="id" value={user.id} />
          <label className="block text-sm">
            Set password
            <input type="password" name="password" required minLength={8} autoComplete="new-password" className={fieldClass} />
          </label>
          <label className="block text-sm">
            Type it again
            <input type="password" name="confirm" required minLength={8} autoComplete="new-password" className={fieldClass} />
          </label>
          <button type="submit" className={secondaryButton} disabled={passwordPending}>
            {passwordPending ? "Saving…" : "Set password"}
          </button>
          {passwordState.error ? <div className="sm:col-span-3"><ErrorNote>{passwordState.error}</ErrorNote></div> : null}
        </form>
      )}
      <form
        action={deleteAction}
        className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"
        onSubmit={(event) => {
          if (self || lastAdmin) {
            event.preventDefault();
            return;
          }
          if (!window.confirm(`Remove ${user.name}? They will not be able to sign in.`)) event.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={user.id} />
        {deleteState.error ? <ErrorNote>{deleteState.error}</ErrorNote> : <span />}
        <button type="submit" className={dangerButton} disabled={deletePending || self || lastAdmin}>
          {deletePending ? "Removing…" : "Remove"}
        </button>
      </form>
    </article>
  );
}

function AddUser({ needsAdmin }: { needsAdmin: boolean }) {
  const [state, action, pending] = useActionState(createUserAction, empty);
  return (
    <section className={panelClass}>
      <h2 className={panelHeading}>Add a person</h2>
      <form action={action} className={panelBody}>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Name
            <input name="name" required maxLength={80} autoComplete="name" className={fieldClass} />
          </label>
          <label className="block text-sm">
            Email
            <input type="email" name="email" required maxLength={180} autoComplete="off" spellCheck={false} className={fieldClass} />
          </label>
        </div>
        <label className="block text-sm">
          <span>
            Role
            <Tip
              text={
                needsAdmin
                  ? "The first person needs to be an admin, so someone can add people and set passwords."
                  : "Contributors can edit the studio and change their own password. Admins can also add people, remove them, and set passwords."
              }
            />
          </span>
          <select name="role" defaultValue={needsAdmin ? "admin" : "contributor"} className={fieldClass}>
            {needsAdmin ? null : <option value="contributor">Contributor</option>}
            <option value="admin">Admin</option>
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Password
            <input type="password" name="password" required minLength={8} autoComplete="new-password" className={fieldClass} />
          </label>
          <label className="block text-sm">
            Type it again
            <input type="password" name="confirm" required minLength={8} autoComplete="new-password" className={fieldClass} />
          </label>
        </div>
        <div>
          <button type="submit" className={primaryButton} disabled={pending}>
            {pending ? "Adding…" : "Add person"}
          </button>
        </div>
      </form>
    </section>
  );
}
