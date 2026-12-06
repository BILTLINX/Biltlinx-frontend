import { Logo } from "@/components/shared/Logo";

/** A quiet placeholder while a page waits for the session. On first load the splash (SplashGate) is over it. */
export function BootScreen({ status = "Getting things ready…" }: { status?: string }) {
  return (
    <div role="status" className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-white px-4 text-center">
      <Logo className="w-[170px]" />
      <p className="text-sm text-gray-500">{status}</p>
    </div>
  );
}
