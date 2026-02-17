import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Home() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });

    loadPosts();

    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  async function loadPosts() {
    setMsg("");
    const { data, error } = await supabase
      .from("posts")
      .select("id,title,created_at,profiles(display_name)")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) setMsg(error.message);
    else setPosts(data ?? []);
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <main style={{ padding: 40, fontFamily: "Arial", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ margin: 0 }}>Coptic Haven</h1>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Link href="/new">New Post</Link>
          {user ? (
            <button onClick={signOut}>Sign out</button>
          ) : (
            <Link href="/auth">Sign in</Link>
          )}
        </div>
      </div>

      <p style={{ marginTop: 10 }}>
        A respectful, faith-aligned space for life questions (college, career, relationships, growth).{" "}
        <strong>This does not replace confession or pastoral guidance.</strong>
      </p>

      {msg && <p style={{ color: "crimson" }}>{msg}</p>}

      <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
        {posts.map((p) => (
          <div key={p.id} style={{ border: "1px solid #ddd", padding: 14, borderRadius: 12 }}>
            <Link href={`/post/${p.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <h2 style={{ margin: 0 }}>{p.title}</h2>
            </Link>
            <div style={{ fontSize: 13, opacity: 0.8, marginTop: 6 }}>
              by {p.profiles?.display_name ?? "Unknown"} • {new Date(p.created_at).toLocaleString()}
            </div>
          </div>
        ))}

        {posts.length === 0 && <p>No posts yet. Create the first one.</p>}
      </div>
    </main>
  );
}
