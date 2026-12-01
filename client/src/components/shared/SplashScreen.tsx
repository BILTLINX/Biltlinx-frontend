"use client";

import { Logo } from "@/components/shared/Logo";

interface SplashScreenProps {
  /** The welcome line, e.g. "Welcome back, Madeline". */
  greeting?: string;
  /** What is happening, under the progress bar. */
  status?: string;
}

/**
 * The branded screen shown while Biltlinx starts up: the logo, a welcome, the tagline and a slim progress bar.
 * It plays its entrance once per visit; when it shows again a moment later (the start page, then the app) it appears in place so the screen doesn't blink.
 */
export function SplashScreen({ greeting = "Welcome", status = "Getting things ready…" }: SplashScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-white px-6 text-center"
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[55%] bg-[radial-gradient(60%_80%_at_50%_0%,rgba(20,101,230,0.10),transparent)]" />

      <div
        className="animate-splash-rise relative flex flex-col items-center gap-7"
        onAnimationEnd={() => {
          document.documentElement.dataset.splashSeen = "1";
        }}
      >
        <Logo className="w-[190px] sm:w-[220px]" />

        <div className="animate-splash-fade flex flex-col items-center gap-1.5" style={{ animationDelay: "0.25s" }}>
          <p className="text-xl font-bold leading-7 text-[#0f172a]">{greeting}</p>
          <p className="text-sm leading-5 text-gray-500">Connecting the Built Environment</p>
        </div>

        <div className="animate-splash-fade flex flex-col items-center gap-3" style={{ animationDelay: "0.45s" }}>
          <div className="h-1 w-44 overflow-hidden rounded-full bg-gray-200">
            <div className="animate-splash-bar h-full w-2/5 rounded-full bg-brand-900" />
          </div>
          <p className="text-xs leading-[17px] text-gray-400">{status}</p>
        </div>
      </div>
    </div>
  );
}
