import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const types: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

const fileName = /^[a-z0-9][a-z0-9.-]*\.(jpg|jpeg|png|gif|webp)$/i;

function imageRoots() {
  const roots: string[] = [];
  const data = process.env.CMS_DATA_DIR?.trim();
  if (data) roots.push(path.join(data, "journal"));
  roots.push(path.join(process.cwd(), "public", "journal"));
  return roots;
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!fileName.test(name) || name.includes("..")) return new Response("Not found", { status: 404 });
  for (const root of imageRoots()) {
    const directory = path.resolve(root);
    const file = path.resolve(directory, name);
    if (!file.startsWith(`${directory}${path.sep}`)) continue;
    if (!fs.existsSync(file)) continue;
    const extension = name.split(".").pop()?.toLowerCase() ?? "";
    const body = fs.readFileSync(file);
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": types[extension] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }
  return new Response("Not found", { status: 404 });
}
