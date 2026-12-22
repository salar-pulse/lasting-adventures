import { guideMaterial, guidePicks } from "@/lib/guide";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();

function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 30) return false;
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

function clip(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export async function POST(request: Request) {
  const key = process.env["OPENAI_API_KEY"]?.trim() ?? "";
  if (!key) return NextResponse.json({ error: "The guide is not available right now." }, { status: 503 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowed(ip)) return NextResponse.json({ error: "The guide needs a short pause. Try again in a few minutes." }, { status: 429 });

  let body: { messages?: { role?: string; content?: string }[]; notes?: string; page?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "That request could not be read." }, { status: 400 });
  }

  const history = (body.messages ?? [])
    .filter((message) => message.role === "user" || message.role === "assistant")
    .slice(-8)
    .map((message) => ({ role: message.role as "user" | "assistant", content: clip(message.content, 2000) }))
    .filter((message) => message.content);
  const latest = [...history].reverse().find((message) => message.role === "user");
  if (!latest) return NextResponse.json({ error: "Ask a question first." }, { status: 400 });

  const notes = clip(body.notes, 6000);
  const page = clip(body.page, 200);
  const { catalog, excerpts, trips } = guideMaterial(`${latest.content}\n${notes}`, page);
  const question = notes ? `${latest.content}\n\nNotes to summarize:\n${notes}` : latest.content;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: [
            "You are the Lasting Adventures guide, a national park trip planner. Help the person build an adventure, summarize notes they paste, give direction, and point them at a real trip they can book.",
            "Use only the catalog and the excerpts. Never invent prices, entering grades, ages, coupon codes, departure dates, or permit claims. If a fact is not in the material, say the Groveland office can confirm it.",
            "List every published trip that fits the request, up to twelve. Do not stop at three when more trips match. Say so if you had to leave some out. Every trip you name must appear in picks, using the trip id from the catalog.",
            "Youth camps are youth-only, including winter and spring, and are chosen by the grade the student will be entering in the fall after the trip, plus backpacking experience. Grade levels refer to the school year participants will be entering in the fall following their summer adventure. Age requirements may also apply. Call all-female trips Female-only adventures, not Women. Schools, scouts, outdoor education, and corporate groups are specialty trips arranged with the office.",
            "When someone asks how to look through trips, use HOW PEOPLE FIND A TRIP. Do not describe a trip wizard, Skip to filters, or a Half Dome only checkbox in advanced search.",
            "Write reply in short plain sentences. No markdown, no headings, no links.",
            'Return JSON: {"reply":"string","picks":[{"id":"catalog id","why":"one sentence"}]}',
            "",
            catalog,
          ].join("\n"),
        },
        { role: "system", content: excerpts || "No page excerpt matched this question." },
        ...history.slice(0, -1),
        { role: "user", content: question },
      ],
    }),
  });

  if (!response.ok) return NextResponse.json({ error: "The guide could not answer just now." }, { status: 502 });
  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = payload.choices?.[0]?.message?.content ?? "";
  let parsed: { reply?: string; picks?: { id?: string; why?: string }[] } = {};
  try {
    parsed = JSON.parse(content);
  } catch {
    parsed = { reply: content };
  }
  const reply = clip(parsed.reply, 1800);
  if (!reply) return NextResponse.json({ error: "The guide did not return an answer." }, { status: 502 });
  return NextResponse.json({ reply, picks: guidePicks(trips, parsed.picks ?? []) });
}
