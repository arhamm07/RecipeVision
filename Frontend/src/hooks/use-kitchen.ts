import { useEffect, useRef, useState } from "react";
import { Collection, discover, message, Options, request } from "@/lib/api";

export function useKitchen(signedIn: boolean) {
  const [data, setData] = useState<Collection>();
  const [view, setView] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const current = useRef<AbortController>();
  useEffect(() => () => current.current?.abort(), []);

  function cancel() {
    current.current?.abort();
    setBusy(false);
  }
  function open(result?: Collection) {
    cancel();
    setView((v) => v + 1);
    setData(result);
    setError("");
    window.scrollTo(0, 0);
  }
  async function run(photo: string, options: Options) {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;
    setBusy(true);
    setError("");
    try {
      const result = await discover(photo, options, signal);
      if (signal.aborted) return;
      setData(result);
      window.scrollTo(0, 0);
      if (signedIn) {
        try {
          const saved = await request<{ chat_id: number }>(
            "/chats",
            "POST",
            { ...result, ...options },
            signal,
          );
          if (!signal.aborted) setData({ ...result, id: saved.chat_id });
        } catch (e) {
          if (!signal.aborted) setError("Couldn't save this search. " + message(e));
        }
      }
    } catch (e) {
      if (!signal.aborted) setError(message(e));
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }
  return { data, view, run, open, error, setError, busy, cancel };
}
