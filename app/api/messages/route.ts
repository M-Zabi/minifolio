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

/** In bytes. */
const MAX_BODY = 64_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}_[a-z0-9-]{1,32}_[0-9a-f]{8}$/;

const NO_STORE = { "Cache-Control": "no-store" };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers: NO_STORE });

/**
 * Only this site's own pages may post. Browsers always say where a request came from; a page
 * on another site trying to fill the inbox is refused. Scripts that send no Origin still meet
 * the validation and the rate limit below.
 */
function fromThisSite(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const from = new URL(origin).host;
    return from === new URL(request.url).host || from === request.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Who a request counts against. On IPv6 every home and every server has a whole /64 of addresses to itself, so those
 * count as one visitor; counting single addresses would limit nobody.
 */
function visitorOf(request: Request) {
  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [front, back] = ip.toLowerCase().split("::").map((part) => (part ? part.split(":") : []));
  const groups = back ? [...front, ...Array<string>(Math.max(0, 8 - front.length - back.length)).fill("0"), ...back] : front;
  return `${groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/** The body as text, or null once it passes the limit: the rest is never read, whatever size was declared. */
async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let size = 0;
  let read = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return read + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel().catch(() => {});
      return null;
    }
    read += decoder.decode(value, { stream: true });
  }
}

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

/** The object in a JSON body, or null. */
function parse(raw: string) {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (!fromThisSite(request)) return fail(403, "Send messages from zabicode.com.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415, "Send JSON.");
  // Refuse an oversized body before reading it, when its size is declared.
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return fail(413, "Too long.");

  try {
    const { env } = await getCloudflareContext({ async: true });
    const { MESSAGES, MESSAGE_LIMITER } = env as unknown as Bindings;
    if (!MESSAGES) throw new Error("The MESSAGES binding is missing from wrangler.jsonc.");

    // Counted before anything is read, so a flood costs next to nothing.
    if (MESSAGE_LIMITER && !(await MESSAGE_LIMITER.limit({ key: visitorOf(request) })).success) return fail(429, "Too many messages. Try again in a minute.");

    const raw = await readBody(request);
    if (raw === null) return fail(413, "Too long.");
    const body = parse(raw);
    if (!body) return fail(400, "Invalid JSON.");
    const item = toEntry(body, new Date());
    if (!item) return fail(422, "Invalid message.");

    // A filled-in honeypot is a bot: it gets a normal-looking answer and nothing is stored.
    if (!body.website) await MESSAGES.put(item.key, JSON.stringify(item.entry, null, 2));
    return Response.json({ id: item.id }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error("Could not store a message:", error);
    return fail(503, "The inbox is unavailable.");
  }
}
