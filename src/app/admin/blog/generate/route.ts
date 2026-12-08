import { hasAdminSession } from "@/lib/admin-auth";
import { draftBlog, optimizeBlog } from "@/lib/blog-ai";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await hasAdminSession())) return Response.json({ error: "Sign in again." }, { status: 401 });
  let body: { mode?: string; topic?: unknown; keywords?: unknown; audience?: unknown; notes?: unknown; length?: unknown; title?: unknown; html?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "That request could not be read." }, { status: 400 });
  }
  const limitKey = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "studio";
  const result = body.mode === "optimize" ? await optimizeBlog(body, limitKey) : await draftBlog(body, limitKey);
  if ("error" in result) return Response.json({ error: result.error }, { status: result.status });
  return Response.json(result.draft);
}
