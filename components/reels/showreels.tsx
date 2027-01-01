"use client";

import { addTransitionType, startTransition, useEffect, useRef, useState } from "react";
import { ReelPlayer } from "@/components/reels/reel-player";
import { arm } from "@/lib/reel-engine";
import type { ShowreelFilm } from "@/lib/reels";

/**
 * One showreel at a time. The next is neither loaded nor mentioned until this one has played to its end; then it is
 * offered, and goes on in the same place, in full screen too if that is where the first was watched.
 */
export function Showreels({ films }: { films: ShowreelFilm[] }) {
  const [index, setIndex] = useState(0);
  const [room, setRoom] = useState<HTMLDivElement | null>(null);
  const moved = useRef(false);
  const film = films[index];

  // The button that was pressed is gone with the first film, so the keyboard goes on with the second.
  useEffect(() => {
    if (moved.current) room?.querySelector<HTMLElement>("section")?.focus({ preventScroll: true });
  }, [index, room]);

  if (!film) return null;
  const then = (index + 1) % films.length;
  const play = () => {
    moved.current = true;
    arm(films[then].slug);
    // A transition draws over the page and leaves out what fills the screen, so there the films simply change over.
    if (document.fullscreenElement) return setIndex(then);
    startTransition(() => {
      addTransitionType("film");
      setIndex(then);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div ref={setRoom}>
        <ReelPlayer key={film.slug} film={film} room={room} {...(films.length > 1 && { next: films[then], onNext: play })} />
      </div>
      <div className="grid gap-x-16 gap-y-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <h3 className="font-serif text-[1.75rem] leading-tight tracking-tight">{film.name}</h3>
        <div className="flex max-w-[70ch] flex-col gap-3">
          <p className="leading-relaxed text-pretty text-muted-foreground">{film.about}</p>
          <p className="text-xs leading-relaxed text-pretty text-muted-foreground">
            {film.note} {film.credit}
          </p>
        </div>
      </div>
    </div>
  );
}
