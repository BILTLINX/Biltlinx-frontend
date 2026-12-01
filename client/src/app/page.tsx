"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SplashScreen } from "@/components/shared/SplashScreen";
import { useSession } from "@/context/SessionContext";

export default function Home() {
  const { status, user } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/home");
    else if (status === "anonymous" || status === "error") router.replace("/auth");
  }, [status, router]);

  return <SplashScreen greeting={user ? `Welcome back, ${user.username}` : "Welcome to Biltlinx"} />;
}
