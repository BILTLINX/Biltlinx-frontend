import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/* Positions are the Figma frame's own (1440 × 900, node 1813:61274); the card fan is scaled as one piece to fit the screen. */

/** The points the link line passes through: its two ends, and one node under each card. */
const LINE: [number, number][] = [
  [292.85, 512.55],
  [402.85, 542.55],
  [555.67, 525.07],
  [720, 538],
  [884.33, 525.07],
  [1037.15, 542.55],
  [1147.15, 512.55],
];
const LINE_START = LINE[0][0];
const LINE_WIDTH = LINE[LINE.length - 1][0] - LINE_START;

/** In linking order, left to right. `delay` fans the cards out from the centre one. */
const CARDS = [
  { label: "Stays", photo: "/images/splash/stays.png", cx: 370, cy: 388, w: 214, h: 272, rotate: -12, chip: 221, delay: 120, z: 1 },
  { label: "Rent", photo: "/images/splash/rent.png", cx: 538, cy: 357, w: 230, h: 294, rotate: -6, chip: 243, delay: 60, z: 2 },
  { label: "Buy", photo: "/images/splash/buy.png", cx: 720, cy: 353, w: 256, h: 326, rotate: 0, chip: 275, delay: 0, z: 3 },
  { label: "Build", photo: "/images/splash/build.png", cx: 902, cy: 357, w: 230, h: 294, rotate: 6, chip: 243, delay: 60, z: 2 },
  { label: "Land", photo: "/images/splash/land.png", cx: 1070, cy: 388, w: 214, h: 272, rotate: 12, chip: 221, delay: 120, z: 1 },
];

/** What is being linked, by how many cards are done. */
const STEPS = ["Linking stays…", "Linking rentals…", "Linking homes…", "Linking verified pros…", "Linking artisans…", "Linking land…"];
const STILL_WAITING = ["Still linking…", "Checking your account…", "Almost there…"];

/** How far along the line (0–1) the node under a card sits. */
const nodeAt = (index: number) => (LINE[index + 1][0] - LINE_START) / LINE_WIDTH;

/** The height of the line at `x`: every stretch is an S-curve with flat ends. */
function lineY(x: number) {
  const next = Math.max(1, LINE.findIndex(([px]) => px >= x));
  const [x0, y0] = LINE[next - 1];
  const [x1, y1] = LINE[next];
  const middle = (x0 + x1) / 2;
  let low = 0;
  let high = 1;
  for (let step = 0; step < 20; step += 1) {
    const t = (low + high) / 2;
    const at = (1 - t) ** 3 * x0 + 3 * (1 - t) * t * middle + t ** 3 * x1;
    if (at < x) low = t;
    else high = t;
  }
  return y0 + (y1 - y0) * low * low * (3 - 2 * low);
}

function Badge({ title, linked, left, top }: { title: string; linked: boolean; left: number; top: number }) {
  return (
    <div className="animate-splash-fade absolute" style={{ left, top }}>
      <div className="animate-splash-float flex items-center gap-2.5 rounded-[18px] bg-white py-2 pl-2 pr-4 shadow-[0px_10px_28px_0px_rgba(11,31,77,0.12)]">
        <span className="relative block size-9 shrink-0 rounded-full bg-[#e2e8f0]">
          {linked && <Image src="/icons/splash-badge-check.svg" alt="" fill className="animate-splash-pop" />}
        </span>
        <span className="flex flex-col items-start gap-px whitespace-nowrap">
          <span className="text-sm font-bold text-[#0b1f4d]">{title}</span>
          <span className={cn("text-xs font-medium", linked ? "text-[#2e9e46]" : "text-[#94a3b8]")}>{linked ? "Linked" : "Linking…"}</span>
        </span>
      </div>
    </div>
  );
}

function Card({ card, linked, done }: { card: (typeof CARDS)[number]; linked: boolean; done: boolean }) {
  const place = {
    left: card.cx - card.w / 2,
    top: card.cy - card.h / 2,
    width: card.w,
    height: card.h,
    zIndex: card.z,
    transform: `rotate(${card.rotate}deg)`,
    animationDelay: `${card.delay}ms`,
    "--splash-from-x": `${720 - card.cx}px`,
    "--splash-turn": `${card.rotate}deg`,
  } as CSSProperties;

  return (
    <div className="animate-splash-card absolute" style={place}>
      <div className={cn("relative size-full overflow-hidden rounded-[30px] bg-white shadow-[0px_18px_40px_0px_rgba(11,31,77,0.16)] transition-transform duration-500", done && card.rotate === 0 && "scale-[1.04]")}>
        <div className="absolute inset-1.5 overflow-hidden rounded-[25px]">
          <Image src={card.photo} alt="" fill loading="eager" sizes="320px" className={cn("object-cover transition-[filter] duration-200", !linked && "grayscale")} />
          <div className={cn("absolute inset-0 bg-white/35 transition-opacity duration-200", linked && "opacity-0")} />
        </div>
        <div className="absolute inset-x-0 flex justify-center" style={{ top: card.chip }}>
          <span
            key={linked ? "linked" : "waiting"}
            className={cn(
              "flex items-center gap-1.5 rounded-full py-[5px] pl-[5px] pr-3 text-[13px] font-semibold shadow-[0px_4px_12px_0px_rgba(11,31,77,0.12)]",
              linked ? "animate-splash-pop border-[1.5px] border-[#2f80ed] bg-white/96 text-[#0b1f4d]" : "border border-[rgba(11,31,77,0.1)] bg-white/85 text-[#64748b]",
            )}
          >
            <span className="relative block size-[18px]">
              <Image src={linked ? "/icons/splash-chip-check.svg" : "/icons/splash-chip-pending.svg"} alt="" fill />
            </span>
            {card.label}
          </span>
        </div>
      </div>
    </div>
  );
}

/** The line threading the cards: drawn up to `progress`, dashed beyond it, with a glowing head. */
function LinkLine({ progress }: { progress: number }) {
  const done = progress >= 1;
  const headX = LINE_START + progress * LINE_WIDTH;
  // The solid line's artwork is 873.3 wide, with 9.5 of room for its glow at each end.
  const drawn = done ? 873.3 : 9.5 + progress * LINE_WIDTH;
  /** Hides the dashes of a half-line (its artwork starting at `left`) up to the head. */
  const aheadOf = (left: number) => ({ clipPath: `inset(-4px 0 -4px ${Math.max(0, headX - left)}px)` });

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {!done && (
        <>
          <div className="absolute left-[291.85px] top-[511.55px] h-8 w-[429.15px]" style={aheadOf(291.85)}>
            <Image src="/icons/splash-link-pending.svg" alt="" fill className="-scale-x-100" />
          </div>
          <div className="absolute left-[719px] top-[511.55px] h-8 w-[429.15px]" style={aheadOf(719)}>
            <Image src="/icons/splash-link-pending.svg" alt="" fill />
          </div>
        </>
      )}

      <div className="absolute left-[283.35px] top-[503.05px] h-[49px] w-[873.3px]" style={{ clipPath: `inset(-10px ${873.3 - drawn}px -10px 0)` }}>
        <Image src="/icons/splash-link-linked.svg" alt="" fill />
      </div>

      {CARDS.map((card, index) => {
        const [x, y] = LINE[index + 1];
        const linked = progress >= nodeAt(index);
        const size = linked ? 34 : 10;
        const image = !linked ? "pending" : index < 3 ? "blue" : "green";
        return (
          <div key={card.label} className="absolute" style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}>
            <Image src={`/icons/splash-node-${image}.svg`} alt="" fill />
          </div>
        );
      })}

      {!done && progress > 0 && (
        <div className="absolute size-[34px]" style={{ left: headX - 17, top: lineY(headX) - 17 }}>
          <Image src="/icons/splash-head-halo.svg" alt="" fill className="animate-splash-halo" />
        </div>
      )}
    </div>
  );
}

interface SplashScreenProps {
  /** How much has linked, from 0 to 1. */
  progress: number;
  /** Set once loading has taken long enough that the status line should keep changing: which line to show. */
  waiting?: number;
}

/** The start-up splash (Figma "Desktop splash · A · Card fan"): five property cards fan out and check in one by one as a link line runs under them. */
export function SplashScreen({ progress, waiting }: SplashScreenProps) {
  const done = progress >= 1;
  const linkedCount = CARDS.filter((_, index) => progress >= nodeAt(index)).length;
  const step = waiting === undefined ? STEPS[linkedCount] : STILL_WAITING[waiting % STILL_WAITING.length];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-linear-to-b from-white to-[#f3f7ff] pt-[46px] text-center">
      <span role="status" className="sr-only">
        Loading Biltlinx
      </span>

      <div aria-hidden className={cn("pointer-events-none absolute left-1/2 top-0 h-full w-[1440px] -translate-x-1/2 transition-opacity duration-500", done && "opacity-0")}>
        <div className="absolute left-[40px] top-[-60px] h-[880px] w-[1360px]">
          <Image src="/icons/splash-glow-blue.svg" alt="" fill />
        </div>
        <div className="absolute left-[720px] top-[420px] h-[860px] w-[1060px]">
          <Image src="/icons/splash-glow-green.svg" alt="" fill />
        </div>
      </div>

      <div className="absolute left-4 top-4 h-12 w-24 sm:left-14 sm:top-9 sm:h-16 sm:w-32">
        <Image src="/images/splash/logo.png" alt="Biltlinx" fill loading="eager" sizes="128px" className="object-contain" />
      </div>
      <div className="absolute right-4 top-7 flex items-center gap-2 rounded-full border border-[rgba(11,31,77,0.08)] bg-white py-2 pl-3 pr-3.5 shadow-[0px_2px_10px_0px_rgba(11,31,77,0.06)] sm:right-14 sm:top-[52px]">
        <span className="relative block size-[7px]">
          <Image src="/icons/splash-dot.svg" alt="" fill />
        </span>
        <span className="text-[13px] font-medium text-[#334155]">Every listing verified</span>
      </div>

      <div aria-hidden className="splash-fan relative shrink-0">
        <div className="splash-fan-stage absolute left-0 top-0 h-[420px] w-[1096px]">
          <div className="absolute left-[-172px] top-[-150px] h-[600px] w-[1440px]">
            {CARDS.map((card, index) => (
              <Card key={card.label} card={card} linked={progress >= nodeAt(index)} done={done} />
            ))}
            <LinkLine progress={progress} />
            <div className="relative z-20">
              <Badge title="Verified pros" linked={progress >= 0.5} left={180} top={170} />
              <Badge title="Artisans" linked={done} left={1110} top={160} />
            </div>
          </div>
        </div>
      </div>

      <div aria-hidden className="relative flex flex-col items-center px-4">
        <p className={cn("mt-[3vh] whitespace-pre text-[13px] font-medium", done ? "text-[#2e9e46]" : "text-[#64748b]")}>
          {done ? "All linked. Welcome home." : `${step}   ${Math.round(progress * 100)}%`}
        </p>

        <div className="mt-[11px] flex gap-2">
          {CARDS.map((card, index) => (
            <span key={card.label} className="block h-1.5 w-7 overflow-hidden rounded-[3px] bg-[rgba(11,31,77,0.1)]">
              <span
                className={cn("block h-full bg-linear-to-r from-[#1465e6]", done && index > 2 ? "to-[#5bcb3a]" : "to-[#2f80ed]")}
                style={{ width: `${Math.min(1, Math.max(0, progress * CARDS.length - index)) * 100}%` }}
              />
            </span>
          ))}
        </div>

        <p className="mt-[3.3vh] text-[length:clamp(34px,min(4.45vw,7.2vh),64px)] font-extrabold leading-[1.26] tracking-[-0.03em] text-[#a3aec2]">
          Welcome to <span className="text-[#0b1f4d]">Bilt</span>
          <span className="bg-[linear-gradient(90deg,#2f80ed_0%,#2f80ed_62%,#5bcb3a_76%,#5bcb3a_100%)] bg-clip-text text-transparent">linx</span>
        </p>
        <p className="mt-[1.2vh] max-w-[900px] text-[length:clamp(14px,1.25vw,18px)] leading-[1.55] text-[#64748b]">Buy, rent, build and manage property. Stays, verified pros and artisans, all linked in one place.</p>
      </div>
    </div>
  );
}
