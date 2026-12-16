"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Visitor } from "@/lib/assistant";
import type { Interview } from "@/lib/interview";

const OPEN_ASSISTANT = "assistant:open";

const loadSheet = () => import("./assistant-sheet");
const loadFloat = () => import("./assistant-float");
const loadInterview = () => import("@/lib/interview");
const AssistantSheet = dynamic(loadSheet, { ssr: false });
const AssistantFloat = dynamic(loadFloat, { ssr: false });

/** Fetch the chat ahead of time, so it opens without a wait. */
export function preloadAssistant() {
  void loadSheet();
  void loadInterview();
}

/**
 * Open the assistant from anywhere. With a message id, it talks about that stored message;
 * with an empty id, it's someone who would rather talk to the bot than fill in the form.
 */
export function openAssistant(visitor: Visitor) {
  window.dispatchEvent(new CustomEvent<Visitor>(OPEN_ASSISTANT, { detail: visitor }));
}

/**
 * Lives in the header, so a conversation survives moving between pages. Closing the sheet leaves
 * Blot floating in the corner until the notes are sent or the visitor ends the chat. Nothing of
 * the chat is downloaded until someone can use it.
 */
export function AssistantHost() {
  const [interview, setInterview] = useState<Interview | null>(null);
  const [open, setOpen] = useState(false);
  const latest = useRef<Interview | null>(null);

  const show = (current: Interview) => {
    latest.current = current;
    setInterview(current);
    setOpen(true);
    window.setTimeout(() => current.begin(), 650);
  };

  useEffect(() => {
    // A chat was running when the page reloaded: Blot waits in the corner.
    let gone = false;
    const restore = async () => {
      if (!sessionStorage.getItem("zk-assistant")) return;
      const { Interview } = await loadInterview();
      const saved = Interview.restore();
      if (gone || !saved || saved.concluded || latest.current) return;
      latest.current = saved;
      setInterview(saved);
    };
    void restore();

    const onOpen = async (event: Event) => {
      const visitor = (event as CustomEvent<Visitor>).detail;
      const { Interview } = await loadInterview();
      const running = latest.current && !latest.current.concluded ? latest.current : null;
      if (running && visitor.id && !running.visitor.id) running.attach(visitor);
      const same = running && (!visitor.id || running.visitor.id === visitor.id);
      show(same ? running : new Interview(visitor));
    };
    window.addEventListener(OPEN_ASSISTANT, onOpen);
    return () => {
      gone = true;
      window.removeEventListener(OPEN_ASSISTANT, onOpen);
    };
  }, []);

  const end = () => {
    latest.current?.end();
    latest.current = null;
    setOpen(false);
    // Let the sheet leave before it's unmounted.
    window.setTimeout(() => setInterview((current) => (latest.current ? current : null)), 600);
  };

  if (!interview) return null;
  return (
    <>
      <AssistantSheet interview={interview} open={open} onOpenChange={setOpen} onEnd={end} />
      <AssistantFloat interview={interview} hidden={open} onOpen={() => show(interview)} onEnd={end} />
    </>
  );
}
