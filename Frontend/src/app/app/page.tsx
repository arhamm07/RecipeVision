"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { History as HistoryIcon, LogOut, Plus } from "lucide-react";
import { Brand } from "@/components/brand";
import { useAccount } from "@/components/account";
import { Composer } from "@/components/composer";
import { useKitchen } from "@/hooks/use-kitchen";
import { message, request } from "@/lib/api";
import "./kitchen.css";

const History = dynamic(() => import("@/components/history").then((m) => m.History));
const Results = dynamic(() => import("@/components/results"), {
  loading: () => <p role="status">Opening recipes…</p>,
});

export default function Kitchen() {
  const email = useAccount();
  const kitchen = useKitchen(!!email);
  const [history, setHistory] = useState(false);

  async function logout() {
    kitchen.cancel();
    try {
      await request("/logout", "POST", {});
      location.replace("/");
    } catch (e) {
      kitchen.setError(message(e));
    }
  }

  return (
    <div className="shell">
      <header className="top">
        <Brand />
        <nav>
          {email ? (
            <>
              {kitchen.data && (
                <button aria-label="New recipe" onClick={() => kitchen.open()}>
                  <Plus />
                  <span>New</span>
                </button>
              )}
              <button
                disabled={kitchen.busy}
                onClick={() => setHistory(true)}
                aria-label="Recipe history"
              >
                <HistoryIcon />
                <span>History</span>
              </button>
              <button aria-label="Sign out" title={"Sign out of " + email} onClick={logout}>
                <LogOut />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login/">Sign in</Link>
              <Link className="button small" href="/signup/">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </header>
      <main>
        {kitchen.error && (
          <p className="notice" role="alert">
            {kitchen.error}
          </p>
        )}
        {kitchen.data ? (
          <Results key={kitchen.view} data={kitchen.data} reset={() => kitchen.open()} />
        ) : (
          <Composer
            signedIn={!!email}
            busy={kitchen.busy}
            cancel={kitchen.cancel}
            run={kitchen.run}
          />
        )}
      </main>
      {history && (
        <History
          close={() => setHistory(false)}
          open={(data) => {
            kitchen.open(data);
            setHistory(false);
          }}
          removed={(id) => {
            if (id === kitchen.data?.id) kitchen.open();
          }}
        />
      )}
    </div>
  );
}
