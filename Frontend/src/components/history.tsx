import { useEffect, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { Collection, message, request, Summary } from "@/lib/api";

type Props = { close: () => void; open: (c: Collection) => void; removed: (id: number) => void };

export function History({ close, open, removed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<Summary[]>([]);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<number>();
  const active = useRef(true);

  async function action(fn: () => Promise<void>, signal?: AbortSignal) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      if (!signal?.aborted) setError(message(e));
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }
  function load(before?: number, signal?: AbortSignal) {
    return action(async () => {
      const data = await request<{ items: Summary[]; more: boolean }>(
        "/chats/summary" + (before ? "?before=" + before : ""),
        "GET",
        undefined,
        signal,
      );
      if (signal?.aborted) return;
      setItems((old) => (before ? [...old, ...data.items] : data.items));
      setMore(data.more);
    }, signal);
  }
  useEffect(() => {
    const controller = new AbortController();
    active.current = true;
    dialog.current?.showModal();
    void load(undefined, controller.signal);
    return () => {
      active.current = false;
      controller.abort();
    };
  }, []);

  return (
    <dialog
      aria-label="Recipe history"
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="drawer">
        <div className="between">
          <h2>History</h2>
          <button onClick={close} aria-label="Close history">
            <X />
          </button>
        </div>
        {!items.length && !busy && !error && (
          <p>Your saved recipes will appear here after your first search.</p>
        )}
        {items.map((item) => (
          <div className="entry" key={item.id}>
            <button
              disabled={busy}
              onClick={() =>
                action(async () => {
                  const result = await request<Collection>("/chats/" + item.id);
                  if (active.current) open(result);
                })
              }
            >
              <strong>{item.title}</strong>
              <small>
                {new Date(item.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </small>
            </button>
            {confirm === item.id ? (
              <>
                <button
                  disabled={busy}
                  className="danger"
                  onClick={() =>
                    action(async () => {
                      await request("/chats/" + item.id, "DELETE");
                      removed(item.id);
                      setItems((old) => old.filter((row) => row.id !== item.id));
                    })
                  }
                >
                  Delete
                </button>
                <button onClick={() => setConfirm(undefined)}>Keep</button>
              </>
            ) : (
              <button
                disabled={busy}
                aria-label={"Delete " + item.title}
                onClick={() => setConfirm(item.id)}
              >
                <Trash2 />
              </button>
            )}
          </div>
        ))}
        {busy && <p role="status">Loading…</p>}
        {error && <p role="alert">{error}</p>}
        {more && (
          <button className="underline" disabled={busy} onClick={() => load(items.at(-1)?.id)}>
            Load more
          </button>
        )}
      </div>
    </dialog>
  );
}
