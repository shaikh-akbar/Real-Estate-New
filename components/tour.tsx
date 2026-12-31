"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { stops, type Stop } from "@/lib/content";
import { Curtain } from "./curtain";

const last = stops.length - 1;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Where the stop's doorway sits on screen, matching object-fit: cover. */
function doorOnScreen(stop: Stop, W: number, H: number) {
  const [iw, ih] = stop.size;
  const k = Math.max(W / iw, H / ih);
  const ox = (W - iw * k) * stop.focus;
  const oy = (H - ih * k) * 0.5;
  const [l, t, r, b] = stop.door!;
  return { l: ox + l * iw * k, t: oy + t * ih * k, r: ox + r * iw * k, b: oy + b * ih * k };
}

export function Tour() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const captions = useRef<(HTMLDivElement | null)[]>([]);
  const progress = useRef(0);
  const rooms = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const getScroll = useCallback(() => progress.current, []);

  useEffect(() => {
    const el = section.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let shown = -1;
    let first = true;
    let before = performance.now();
    const pointer = { x: 0, y: 0, cx: 0, cy: 0 };

    const draw = (p: number) => {
      const W = stage.current!.clientWidth;
      const H = stage.current!.clientHeight;
      const i = Math.min(last, Math.floor(p));
      const f = p - i;

      layers.current.forEach((layer, n) => {
        if (!layer) return;
        const visible = n === i || (n === i + 1 && f > 0);
        layer.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const inner = layer.firstElementChild as HTMLElement;
        if (n === i) {
          layer.style.clipPath = "none";
          layer.style.opacity = "1";
          inner.style.transform = "none";
        }
      });

      const here = layers.current[i]!;
      const next = layers.current[i + 1];
      const stop = stops[i];
      const video = here.querySelector("video");

      if (video && video.duration) {
        const t = f * (video.duration - 0.05);
        if (Math.abs(video.currentTime - t) > 0.02 && !video.seeking) video.currentTime = t;
      }

      if (next && f > 0) {
        const inner = next.firstElementChild as HTMLElement;
        if (reduced.matches || video || !stop.door) {
          next.style.clipPath = "none";
          next.style.opacity = String(smooth(0.8, 1, f));
          inner.style.transform = "none";
        } else {
          // Push the camera at the doorway until the opening fills the screen.
          const d = doorOnScreen(stop, W, H);
          const cx = (d.l + d.r) / 2;
          const cy = (d.t + d.b) / 2;
          const full = Math.max(W / (d.r - d.l), H / (d.b - d.t)) * 1.02;
          const e = Math.pow(f, 1.7);
          const s = Math.exp(Math.log(full) * e);
          const pan = smooth(0, 1, f);
          const tx = clamp(cx + (W / 2 - cx) * pan - s * cx, W - s * W, 0);
          const ty = clamp(cy + (H / 2 - cy) * pan - s * cy, H - s * H, 0);
          (here.firstElementChild as HTMLElement).style.transform =
            `translate3d(${tx}px,${ty}px,0) scale(${s})`;

          const l = d.l * s + tx;
          const t = d.t * s + ty;
          const r = d.r * s + tx;
          const b = d.b * s + ty;
          const open = f > 0.995;
          next.style.clipPath = open
            ? "none"
            : `inset(${Math.max(0, t)}px ${Math.max(0, W - r)}px ${Math.max(0, H - b)}px ${Math.max(0, l)}px)`;
          next.style.opacity = String(smooth(0.2, 0.55, f));
          // The room beyond starts small around the doorway, then settles.
          const ns = 1 + 0.35 * (1 - smooth(0.2, 1, f));
          const mx = ((l + r) / 2 - W / 2) * (1 - pan) * 0.3;
          inner.style.transform = `translate3d(${mx}px,0,0) scale(${ns})`;
        }
      }

      captions.current.forEach((c, n) => {
        if (!c) return;
        const away = p - n;
        const o = 1 - smooth(0.16, 0.34, Math.abs(away));
        c.style.opacity = String(o);
        c.style.visibility = o < 0.01 ? "hidden" : "visible";
        c.style.transform = reduced.matches ? "none" : `translate3d(0,${away * -120}px,0)`;
      });

      const nearest = Math.round(p);
      if (nearest !== shown) {
        shown = nearest;
        setActive(nearest);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // Time-based easing, so slow devices keep up with the scroll.
      const dt = Math.min(100, Math.max(0, now - before)) / 1000;
      before = now;
      const box = el.getBoundingClientRect();
      document.documentElement.toggleAttribute("data-past-tour", box.bottom < 80);
      if (box.bottom < 0) return;
      const run = box.height - innerHeight;
      const target = clamp(-box.top / run) * last;
      const gap = target - progress.current;
      progress.current =
        first || reduced.matches || Math.abs(gap) < 0.0005 ? target : progress.current + gap * (1 - Math.exp(-7 * dt));
      first = false;
      draw(progress.current);

      pointer.cx += (pointer.x - pointer.cx) * (1 - Math.exp(-3 * dt));
      pointer.cy += (pointer.y - pointer.cy) * (1 - Math.exp(-3 * dt));
      stage.current!.style.transform = reduced.matches
        ? "none"
        : `scale(1.03) translate3d(${pointer.cx * -1.2}%,${pointer.cy * -1.2}%,0)`;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX / innerWidth - 0.5;
      pointer.y = e.clientY / innerHeight - 0.5;
    };
    addEventListener("pointermove", move);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
    };
  }, []);

  // Keep the current room visible in the strip on narrow screens.
  useEffect(() => {
    const strip = rooms.current!;
    const item = strip.children[active] as HTMLElement;
    strip.scrollTo({
      left: item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  const goTo = (n: number) => {
    const el = section.current!;
    const run = el.offsetHeight - innerHeight;
    scrollTo({ top: el.offsetTop + (n / last) * run, behavior: "smooth" });
  };

  return (
    <section ref={section} id="tour" className="tour" aria-label="House tour">
      <div className="tour-pin">
        <div ref={stage} className="tour-stage">
          {stops.map((stop, n) => (
            <div
              key={stop.id}
              ref={(node) => {
                layers.current[n] = node;
              }}
              className="tour-layer"
              style={{ visibility: n === 0 ? "visible" : "hidden" }}
            >
              <div className="tour-inner">
                {stop.video ? (
                  <video
                    src={stop.video}
                    poster={stop.image}
                    muted
                    playsInline
                    preload="auto"
                    style={{ objectPosition: `${stop.focus * 100}% 50%` }}
                  />
                ) : (
                  <Image
                    src={stop.image}
                    alt={`${stop.label} view of the house`}
                    fill
                    sizes="100vw"
                    preload={n === 0}
                    loading={n === 0 ? undefined : "eager"}
                    style={{ objectFit: "cover", objectPosition: `${stop.focus * 100}% 50%` }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <Curtain getScroll={getScroll} />
        <div className="tour-shade" />

        <div className="tour-captions">
          {stops.map((stop, n) => {
            const Title = n === 0 ? "h1" : "h2";
            return (
              <div
                key={stop.id}
                ref={(node) => {
                  captions.current[n] = node;
                }}
                className="tour-caption"
                style={{ opacity: n === 0 ? 1 : 0 }}
              >
                <Title>{stop.title}</Title>
                <p>{stop.text}</p>
                {n === last && (
                  <a className="button" href="#visit">
                    Schedule a visit
                  </a>
                )}
              </div>
            );
          })}
        </div>

        <nav ref={rooms} className="rooms" aria-label="Jump to a room">
          {stops.map((stop, n) => (
            <button
              key={stop.id}
              type="button"
              onClick={() => goTo(n)}
              aria-current={active === n ? "true" : undefined}
            >
              <Image src={stop.image} alt="" width={64} height={40} />
              <span>{stop.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
