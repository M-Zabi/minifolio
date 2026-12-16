import { getCloudflareContext } from "@opennextjs/cloudflare";
import { contact } from "@/lib/contact";

/**
 * Zabi's inbox. Contact messages and the assistant's notes are stored in the MESSAGES
 * KV namespace (wrangler.jsonc), one readable JSON entry each. Notes share their message's
 * key plus "_notes", so the two sit side by side in the Cloudflare dashboard. Someone who only
 * talked to the bot gets an entry of their own.
 */

type Bindings = {
  MESSAGES?: { put(key: string, value: string): Promise<void> };
  MESSAGE_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const MAX_BODY = 40_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}_[a-z0-9-]{1,32}_[0-9a-f]{8}$/;

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** A trimmed string within limits, or null. */
function text(value: unknown, min: number, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length >= min && trimmed.length <= max ? trimmed : null;
}

function createId(name: string, now: Date) {
  const slug = name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 32)
    .replace(/^-+|-+$/g, "");
  return `${now.toISOString().slice(0, 16).replace(":", "-")}_${slug || "visitor"}_${crypto.randomUUID().slice(0, 8)}`;
}

/** Turns a request body into the key and entry to store, or null if it isn't valid. */
function toEntry(body: Record<string, unknown>, now: Date): { id: string; key: string; entry: object } | null {
  const name = text(body.name, 1, 200);
  const email = text(body.email, 3, 254);
  if (!name || !email || !EMAIL.test(email)) return null;

  if (body.kind === "message") {
    const message = text(body.message, 10, 2000);
    const company = text(body.company, 0, 200);
    const timeline = text(body.timeline, 0, 60);
    const reason = contact.reasons.find((r) => r.id === body.reason);
    if (message === null || company === null || timeline === null || !reason) return null;
    const id = createId(name, now);
    return { id, key: id, entry: { receivedAt: now.toISOString(), name, email, company, reason: reason.label, timeline, message } };
  }

  if (body.kind === "notes") {
    const replyTo = text(body.replyTo, 0, 80);
    const reason = text(body.reason, 0, 80);
    if (replyTo === null || reason === null || (replyTo && !ID.test(replyTo)) || !Array.isArray(body.notes) || !Array.isArray(body.questions)) return null;
    if (body.notes.length > 20 || body.questions.length > 20) return null;
    const notes: [string, string][] = [];
    for (const note of body.notes as ({ label?: unknown; value?: unknown } | null)[]) {
      const label = text(note?.label, 1, 80);
      const value = text(note?.value, 1, 1000);
      if (!label || !value) return null;
      notes.push([label, value]);
    }
    const questions = body.questions.map((q) => text(q, 1, 1000));
    if (questions.includes(null) || notes.length + questions.length === 0) return null;
    const id = replyTo || createId(name, now);
    return {
      id,
      key: `${id}_notes`,
      entry: { receivedAt: now.toISOString(), name, email, reason, notes: Object.fromEntries(notes), questionsForYou: questions },
    };
  }

  return null;
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415, "Send JSON.");
  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, "Too long.");

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail(400, "Invalid message.");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "Invalid JSON.");
  }

  const item = toEntry(body, new Date());
  if (!item) return fail(422, "Invalid message.");
  // A filled-in honeypot is a bot: it gets a normal-looking answer and nothing is stored.
  if (body.website) return Response.json({ id: item.id }, { status: 201 });

  try {
    const { env } = await getCloudflareContext({ async: true });
    const { MESSAGES, MESSAGE_LIMITER } = env as unknown as Bindings;
    if (!MESSAGES) throw new Error("The MESSAGES binding is missing from wrangler.jsonc.");

    const visitor = request.headers.get("cf-connecting-ip") ?? "local";
    if (MESSAGE_LIMITER && !(await MESSAGE_LIMITER.limit({ key: visitor })).success) return fail(429, "Too many messages. Try again in a minute.");

    await MESSAGES.put(item.key, JSON.stringify(item.entry, null, 2));
  } catch (error) {
    console.error("Could not store a message:", error);
    return fail(503, "The inbox is unavailable.");
  }
  return Response.json({ id: item.id }, { status: 201 });
}
