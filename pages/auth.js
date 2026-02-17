import { useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";

export default function Auth() {
  const r = useRouter();
  const [mode, setMode] = useState("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [msg, setMsg] = useState("");

  async function ensureProfile(userId) {
    const name = (displayName || "Anonymous").trim() || "Anonymous";
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      display_name: name,
    });
    if (error) throw error;
  }

  async function handle(e) {
    e.preventDefault();
    setMsg("");

    try {
      if (mode === "signup") {
        if (mode === "signup") {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;

  // Some Supabase projects require email confirmation, so session may not exist yet.
  // If we have a session, create the profile immediately.
  if (data.session?.user) {
    await ensureProfile(data.session.user.id);
    r.push("/");
    return;
  }

  // If no session yet, ask them to check email (confirmation), then sign in.
  setMsg("Account created. Check your email to confirm, then sign in.");
  setMode("login");
  return;
}

      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) await ensureProfile(data.user.id);
        r.push("/");
      }
    } catch (err) {
      setMsg(err?.message || "Something went wrong");
    }
  }

  return (
    <main style={{ padding: 40, fontFamily: "Arial", maxWidth: 520, margin: "0 auto" }}>
      <h1>{mode === "signup" ? "Create account" : "Sign in"}</h1>

      <form onSubmit={handle} style={{ display: "grid", gap: 10 }}>
        <label>Email</label>
        <input value={email} onChange={(e)=>setEmail(e.target.value)} />

        <label>Password</label>
        <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />

        {mode === "signup" && (
          <>
            <label>Display name (pseudonymous is fine)</label>
            <input
              value={displayName}
              onChange={(e)=>setDisplayName(e.target.value)}
              placeholder="NJIT_ME_Student"
            />
          </>
        )}

        <button type="submit">
          {mode === "signup" ? "Sign up" : "Sign in"}
        </button>

        <div style={{ color: "crimson" }}>{msg}</div>

        <a
          href="#"
          onClick={(e)=>{e.preventDefault(); setMode(mode==="signup" ? "login" : "signup");}}
        >
          {mode === "signup" ? "Already have an account? Sign in" : "Need an account? Sign up"}
        </a>
      </form>
    </main>
  );
}
