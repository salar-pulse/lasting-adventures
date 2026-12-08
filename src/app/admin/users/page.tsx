import { UsersDesk } from "@/components/admin/users-desk";
import { AdminHeading, Notice, ledeClass } from "@/components/admin/ui";
import { currentSession, requireAdmin } from "@/lib/admin-auth";
import { ENV_ADMIN_ID, listStudioUsers } from "@/lib/studio-users";

export async function generateMetadata() {
  const session = await currentSession();
  return { title: session?.role === "contributor" ? "Account · Studio" : "Users · Studio" };
}

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const session = await requireAdmin();
  const { saved } = await searchParams;
  const users = listStudioUsers();
  const admin = session.role === "admin";
  const adminCount = users.filter((user) => user.role === "admin").length;
  return (
    <div>
      <AdminHeading title={admin ? "Users" : "Account"} />
      <p className={ledeClass}>
        {admin
          ? "Admins can add people, remove them, change roles, and set passwords. Contributors can edit the studio and change their own password."
          : "Change the password for your studio sign-in."}
      </p>
      {session.id === ENV_ADMIN_ID ? (
        <Notice tone="warn">
          You are signed in with the server password. Add a person below, including yourself if you want an email and a password you can change. This server password keeps working in this browser until you log out. The next sign-in uses an email and password.
        </Notice>
      ) : null}
      {saved === "created" ? <Notice>Person added. They can sign in with that email and password.</Notice> : null}
      {saved === "deleted" ? <Notice>Person removed. That sign-in no longer works.</Notice> : null}
      {saved === "role" ? <Notice>Role updated.</Notice> : null}
      {saved === "password" ? <Notice>Password set. They will need it the next time they sign in.</Notice> : null}
      {saved === "yours" ? <Notice>Your password was changed.</Notice> : null}
      <UsersDesk currentId={session.id} envAdmin={session.id === ENV_ADMIN_ID} admin={admin} users={admin ? users : []} adminCount={admin ? adminCount : 0} />
    </div>
  );
}
