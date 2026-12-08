import { hasAdminSession } from "@/lib/admin-auth";
import { saveMedia } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await hasAdminSession())) return Response.json({ error: "Sign in again." }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "Choose a picture." }, { status: 400 });
  const folder = String(form.get("folder") ?? "").trim();
  const saved = await saveMedia(file, folder || null, {
    park: String(form.get("park") ?? ""),
    date: String(form.get("date") ?? ""),
    code: String(form.get("code") ?? ""),
    title: String(form.get("title") ?? ""),
  });
  if (saved.error || !saved.item) return Response.json({ error: saved.error ?? "That picture could not be saved." }, { status: 400 });
  return Response.json(saved.item);
}
