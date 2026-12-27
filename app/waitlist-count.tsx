"use client";

import { useEffect, useRef, useState } from "react";

// Share one request across both forms and the adoption dialog.
export function useWaitlistCount() {
  const [count, setCount] = useState<number | null>(null);
  const afterSignup = useRef(() => {});
  useEffect(() => {
    let active: AbortController | undefined;
    let channel: BroadcastChannel | undefined;
    try {
      channel = new BroadcastChannel("gitling-waitlist");
    } catch {}

    async function refresh() {
      active?.abort();
      if (document.hidden) return;
      const controller = new AbortController();
      active = controller;
      try {
        const res = await fetch("/api/waitlist", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw Error();
        const { count } = await res.json();
        if (!Number.isSafeInteger(count) || count < 0) throw Error();
        if (!controller.signal.aborted) setCount(count);
      } catch {
        // Never show a made-up zero or keep a stale value marked live.
        if (!controller.signal.aborted) setCount(null);
      }
    }
    if (channel) channel.onmessage = refresh;
    afterSignup.current = () => {
      setCount(null);
      void refresh();
      try {
        channel?.postMessage("refresh");
      } catch {}
    };
    void refresh();
    const timer = window.setInterval(refresh, 10000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      active?.abort();
      window.clearInterval(timer);
      channel?.close();
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, []);
  return { count, afterSignup: () => afterSignup.current() };
}

export function WaitlistCount({ count }: { count: number | null }) {
  if (count === null) return null;
  return (
    <span className="waitlist-count" title="Live waitlist total">
      <strong key={count}>{count.toLocaleString("en-US")}</strong>{" "}
      {count === 1 ? "person " : "people "}on the waitlist
    </span>
  );
}
