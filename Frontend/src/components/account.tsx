"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";

export function useAccount() {
  const [email, setEmail] = useState<string | null>();
  useEffect(() => {
    // Discard tokens left by the previous browser storage implementation.
    try {
      localStorage.removeItem("recipe-vision-token");
    } catch {}
    const controller = new AbortController();
    const refresh = () => {
      request<{ email: string | null }>("/session", "GET", undefined, controller.signal)
        .then((data) => setEmail(data.email))
        .catch(() => {
          if (!controller.signal.aborted) setEmail(null);
        });
    };
    refresh();
    const onRestore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener("pageshow", onRestore);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", onRestore);
    };
  }, []);
  return email;
}

export function AccountLinks() {
  const email = useAccount();
  return email ? (
    <Link className="button small" href="/app/">
      My kitchen
    </Link>
  ) : (
    <>
      <Link href="/login/">Sign in</Link>
      <Link className="button small" href="/signup/">
        Sign up
      </Link>
    </>
  );
}
