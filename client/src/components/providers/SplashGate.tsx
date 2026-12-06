"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { SplashScreen } from "@/components/shared/SplashScreen";
import { useSession } from "@/context/SessionContext";
import { cn } from "@/lib/utils";

/** The cards fan out before the line starts. */
const ENTER_MS = 500;
/** How long the link line takes to run end to end. */
const LINK_MS = 1800;
/** The finished picture is held, then faded into the page. */
const HOLD_MS = 400;
const FADE_MS = 450;
/** While the session is still loading the line stops here, short of the last card. */
const WAITING_AT = 0.85;
/** Past this, the status line starts rotating, one line every `ROTATE_MS`. */
const SLOW_MS = 4000;
const ROTATE_MS = 2000;

/** Pages with their own first screen, which open without the splash. */
const NO_SPLASH = ["/auth", "/onboarding"];

/**
 * Plays the splash over the app when the site is first opened, and keeps it up until the animation has run through and the session is known.
 * The page loads underneath, so it is ready when the splash fades. It plays once per full load, not on navigation.
 */
export function SplashGate() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(() => !NO_SPLASH.some((path) => pathname.startsWith(path)));
  const finish = useCallback(() => setVisible(false), []);
  return visible ? <Splash onFinished={finish} /> : null;
}

function Splash({ onFinished }: { onFinished: () => void }) {
  const { status } = useSession();
  const [progress, setProgress] = useState(0);
  const [waiting, setWaiting] = useState<number>();
  const [leaving, setLeaving] = useState(false);
  const loaded = useRef(false);
  const done = progress >= 1;

  useEffect(() => {
    loaded.current = status !== "loading";
  }, [status]);

  useEffect(() => {
    let frame = 0;
    let last: number | undefined;
    let elapsed = 0;
    let linked = 0;
    const tick = (now: number) => {
      // Capped, so a stalled or background tab resumes where it was instead of jumping ahead.
      const delta = last === undefined ? 0 : Math.min(now - last, 50);
      last = now;
      elapsed += delta;
      if (elapsed > ENTER_MS) {
        linked = Math.min(loaded.current ? 1 : WAITING_AT, linked + delta / LINK_MS);
        setProgress(linked);
      }
      if (elapsed > SLOW_MS && !loaded.current) setWaiting(Math.floor((elapsed - SLOW_MS) / ROTATE_MS));
      if (linked < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // When the session can't be loaded there is nothing to celebrate: go straight to the page's "Try again".
  const failed = status === "error";
  useEffect(() => {
    if (!done && !failed) return;
    const timer = setTimeout(() => setLeaving(true), done ? HOLD_MS : 0);
    return () => clearTimeout(timer);
  }, [done, failed]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onFinished, FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving, onFinished]);

  return (
    <div className={cn("splash-overlay fixed inset-0 z-[1000] transition-opacity ease-out", leaving && "pointer-events-none opacity-0")} style={{ transitionDuration: `${FADE_MS}ms` }}>
      <SplashScreen progress={progress} waiting={waiting} />
    </div>
  );
}
