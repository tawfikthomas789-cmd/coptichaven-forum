import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";

export default function NewPost() {
  const r = useRouter();
  const [user, setUser] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user ?? null;
      setUser(u);
      if (!u) r.push("/auth");
    });
  }, [r]);

  async function createPost(e) {
    e.preventDefault();
    setMsg("");

    if (!title.trim() || !body.trim()) {
      setMsg("Please add a title and body.");
      return;
    }

    const { data, error } = await supabase
      .from("posts")
      .insert({
        author_id: user.id,
        title: title.trim(),
        body: body.trim(),
      })
      .select("id")
      .single();

    if (error) {
      setMsg(error.message);
      return;
    }

    r.push(`/post/${data.id}`);
  }

  return (
    <main style={{ padding: 40, fontFamily: "Arial", maxWidth: 720, margin: "0 auto" }}>
      <h1>New Post</h1>

      <form onSubmit={createPost} style={{ display: "grid", gap: 10 }}>
        <label>Title</label>
        <input value={title} onChange={(e)=>setTitle(e.target.value)} />

        <label>Body</label>
        <textarea rows={10} value={body} onChange={(e)=>setBody(e.target.value)} />

        <button type="submit">Post</button>

        <div style={{ color: "crimson" }}>{msg}</div>
      </form>
    </main>
  );
}
