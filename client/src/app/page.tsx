"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BootScreen } from "@/components/shared/BootScreen";
import { useSession } from "@/context/SessionContext";

export default function Home() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/home");
    else if (status === "anonymous" || status === "error") router.replace("/auth");
  }, [status, router]);

  return <BootScreen />;
}
