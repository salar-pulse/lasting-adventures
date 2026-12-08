import { readMediaBytes } from "@/lib/media";

export const dynamic = "force-dynamic";

const types: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const body = readMediaBytes(name);
  if (!body) return new Response("Not found", { status: 404 });
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": types[extension] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
