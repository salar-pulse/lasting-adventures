import { loginAction } from "@/app/admin/actions";
import { adminPassword, hasAdminSession } from "@/lib/admin-auth";
import { studioUserCount } from "@/lib/studio-users";
import { redirect } from "next/navigation";

export const metadata = { title: "Sign in · Studio" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  if (await hasAdminSession()) redirect("/admin/");
  const params = await searchParams;
  const ready = Boolean(adminPassword());
  const accounts = studioUserCount() > 0;
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-sm">
        <p className="text-center text-[11px] font-medium uppercase tracking-[0.16em] text-moss">Lasting Adventures</p>
        <h1 className="mt-2 text-center font-serif text-5xl tracking-tight text-forest">Studio</h1>
        <p className="mt-3 text-center text-sm leading-relaxed text-muted">
          {accounts ? "Sign in with your email and password." : "Sign in to edit pages, trips, and pictures."}
        </p>
        {params.error ? (
          <p className="mt-5 rounded-2xl border border-clay/30 bg-[#f8efe9] px-4 py-3 text-sm text-clay">
            {accounts ? "That email or password did not match." : "That password did not match."}
          </p>
        ) : null}
        {!ready ? (
          <p className="mt-5 rounded-2xl border border-line bg-card px-4 py-3 text-sm text-muted">
            Set ADMIN_PASSWORD in the environment before anyone can sign in.
          </p>
        ) : null}
        <form action={loginAction} className="mt-5 grid gap-4 rounded-3xl border border-line bg-card p-6">
          <input type="hidden" name="next" value={params.next ?? "/admin/"} />
          {accounts ? (
            <label className="block text-sm">
              <span>Email</span>
              <input type="email" name="email" required autoComplete="username" spellCheck={false} className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 outline-none focus:border-pine" />
            </label>
          ) : null}
          <label className="block text-sm">
            <span>Password</span>
            <input type="password" name="password" required autoComplete="current-password" className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 outline-none focus:border-pine" />
          </label>
          <button type="submit" className="rounded-full bg-forest px-4 py-2.5 text-sm text-paper hover:bg-pine">
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
