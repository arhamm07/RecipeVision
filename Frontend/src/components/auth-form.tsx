"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { message, request } from "@/lib/api";
import { Brand, DishPhoto } from "./brand";

export function AuthForm({ signup = false }: { signup?: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const body = { email: String(values.get("email")).trim(), password: values.get("password") };
    setError("");
    setBusy(true);
    try {
      if (signup) await request("/register", "POST", body);
      await request("/login", "POST", body);
      location.replace("/app/");
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-body">
        <Brand />
        <form method="post" onSubmit={submit}>
          <h1>{signup ? "Create an account" : "Welcome back"}</h1>
          <p>
            {signup
              ? "Keep your recipes together and unlock AI generation."
              : "Sign in to open your recipe history."}
          </p>
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            autoComplete="email"
            id="email"
            name="email"
            required
            maxLength={120}
            placeholder="you@example.com"
          />
          <label htmlFor="password">Password</label>
          <div className="password">
            <input
              type={visible ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              id="password"
              name="password"
              required
              minLength={signup ? 12 : 1}
              maxLength={256}
              placeholder={signup ? "At least 12 characters" : "Your password"}
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="button" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"} <ArrowRight />
          </button>
          <p>
            {signup ? "Already have an account? " : "New to RecipeVision? "}
            <Link href={signup ? "/login/" : "/signup/"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </form>
      </div>
      <div className="auth-photo">
        <DishPhoto />
      </div>
    </main>
  );
}
