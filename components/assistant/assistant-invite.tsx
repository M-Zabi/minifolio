"use client";

import { useEffect } from "react";
import { MessageCircleIcon } from "lucide-react";
import { preloadAssistant } from "@/components/assistant/assistant-host";
import { Blob } from "@/components/assistant/blob";
import { Button } from "@/components/ui/button";

/** Shown once a message is safely stored: Blot offers to ask a few questions while the visitor waits. */
export default function AssistantInvite({ onOpen }: { onOpen: () => void }) {
  useEffect(preloadAssistant, []);

  return (
    <div className="flex w-full items-center gap-2 border-t border-rule pt-6 sm:gap-4">
      <Blob small className="-my-4 -ml-5 w-32 shrink-0 sm:w-36" />
      <div className="flex min-w-0 flex-col items-start gap-3">
        <p className="max-w-[34ch] text-[0.9375rem] leading-relaxed text-muted-foreground">
          <span className="font-serif text-xl leading-snug text-foreground">Have two minutes?</span>
          <br />
          Blot, my assistant, can ask what I’d ask first. You’ll get a better reply.
        </p>
        <Button size="lg" onClick={onOpen}>
          <MessageCircleIcon data-icon="inline-start" />
          Chat with Blot
        </Button>
      </div>
    </div>
  );
}
