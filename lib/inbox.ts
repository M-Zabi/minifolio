import type { ReasonId } from "@/lib/contact";

/** What the site can put in Zabi's inbox (see app/api/messages/route.ts). */
export type InboxItem =
  | {
      kind: "message";
      name: string;
      email: string;
      company: string;
      reason: ReasonId;
      timeline: string;
      message: string;
      /** Honeypot: people never see this field, bots fill it in. */
      website: string;
    }
  | {
      kind: "notes";
      /** Id of the message these notes belong to; empty if the visitor only talked to the bot. */
      replyTo: string;
      name: string;
      email: string;
      reason: string;
      notes: { label: string; value: string }[];
      questions: readonly string[];
    };

/** Resolves with the stored item's id, and throws unless the server confirms it was stored. */
export async function postToInbox(item: InboxItem): Promise<string> {
  const res = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error(`Inbox answered ${res.status}`);
  const { id } = (await res.json()) as { id: string };
  return id;
}
