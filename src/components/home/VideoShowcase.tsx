"use client";

import { useEffect, useRef, useState } from "react";

import { PauseIcon, PlayIcon, VolumeIcon } from "@/components/ui/icons";

export function VideoShowcase({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const stoppedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // La vidéo n'est téléchargée et lue que lorsqu'elle est visible.
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) node.pause();
        else if (!stoppedByUser.current && !saveData && !reduced) node.play().catch(() => undefined);
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [src]);

  const toggle = () => {
    const node = video.current;
    if (!node) return;
    stoppedByUser.current = !node.paused;
    if (node.paused) node.play().catch(() => undefined);
    else node.pause();
  };

  const button = "grid size-12 place-items-center rounded-full bg-ink/70 text-cream backdrop-blur transition hover:scale-110 hover:bg-gold hover:text-ink";

  return (
    <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-night ring-1 ring-white/10 sm:aspect-video">
      <video
        ref={video}
        src={src}
        poster={poster || undefined}
        muted={muted}
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={toggle}
        className="h-full w-full cursor-pointer object-cover transition duration-700 group-hover:scale-[1.03] group-hover:brightness-110"
        aria-label={label}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
      {label && <p className="pointer-events-none absolute bottom-6 left-5 max-w-[60%] text-xs font-bold uppercase tracking-[0.16em] text-cream/80">{label}</p>}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button type="button" onClick={toggle} className={button} aria-label={playing ? "Mettre la vidéo en pause" : "Lire la vidéo"}>
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} className={button} aria-label={muted ? "Activer le son" : "Couper le son"}>
          <VolumeIcon muted={muted} />
        </button>
      </div>
    </div>
  );
}
