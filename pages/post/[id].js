import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";

export default function PostPage() {
  const r = useRouter();
  const { id } = r.query;

  const [user, setUser] = useState(null);
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentBody, setCommentBody] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // Get current user (optional for reading, required for commenting)
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });

    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  useEffect(() => {
    if (!id) return;
    loadPostAndComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadPostAndComments() {
    setMsg("");

    const { data: postData, error: postErr } = await supabase
      .from("posts")
      .select("id,title,body,created_at,author_id,profiles(display_name)")
      .eq("id", id)
      .single();

    if (postErr) {
      setMsg(postErr.message);
      return;
    }
    setPost(postData);

    const { data: commentData, error: commentErr } = await supabase
      .from("comments")
      .select("id,body,created_at,author_id,profiles(display_name)")
      .eq("post_id", id)
      .order("created_at", { ascending: true });

    if (commentErr) {
      setMsg(commentErr.message);
      return;
    }
    setComments(commentData ?? []);
  }

  async function addComment(e) {
    e.preventDefault();
    setMsg("");

    if (!user) {
      r.push("/auth");
      return;
    }
    if (!commentBody.trim()) {
      setMsg("Write a comment first.");
      return;
    }

    const { error } = await supabase.from("comments").insert({
      post_id: id,
      author_id: user.id,
      body: commentBody.trim(),
    });

    if (error) {
      setMsg(error.message);
      return;
    }

    setCommentBody("");
    loadPostAndComments();
  }

  async function deleteComment(commentId, authorId) {
    setMsg("");
    if (!user || user.id !== authorId) return;

    const { error } = await supabase.from("comments").delete().eq("id", commentId);
    if (error) {
      setMsg(error.message);
      return;
    }
    loadPostAndComments();
  }

  async function deletePost() {
    setMsg("");
    if (!user || !post || user.id !== post.author_id) return;

    const { error } = await supabase.from("posts").delete().eq("id", post.id);
    if (error) {
      setMsg(error.message);
      return;
    }
    r.push("/");
  }

  return (
    <main style={{ padding: 40, fontFamily: "Arial", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <Link href="/">← Back</Link>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/new">New Post</Link>
          <Link href="/auth">{user ? "Account" : "Sign in"}</Link>
        </div>
      </div>

      {msg && <p style={{ color: "crimson" }}>{msg}</p>}

      {!post ? (
        <p>Loading...</p>
      ) : (
        <>
          <h1 style={{ marginBottom: 6 }}>{post.title}</h1>
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 14 }}>
            by {post.profiles?.display_name ?? "Unknown"} •{" "}
            {new Date(post.created_at).toLocaleString()}
          </div>

          <div style={{ whiteSpace: "pre-wrap", border: "1px solid #ddd", padding: 14, borderRadius: 10 }}>
            {post.body}
          </div>

          {user && user.id === post.author_id && (
            <div style={{ marginTop: 12 }}>
              <button onClick={deletePost} style={{ background: "crimson", color: "white", border: "none", padding: "8px 12px", borderRadius: 8 }}>
                Delete post
              </button>
            </div>
          )}

          <hr style={{ margin: "24px 0" }} />

          <h2>Comments</h2>

          {comments.length === 0 ? (
            <p>No comments yet.</p>
          ) : (
            comments.map((c) => (
              <div key={c.id} style={{ border: "1px solid #eee", padding: 12, borderRadius: 10, marginBottom: 10 }}>
                <div style={{ fontSize: 13, opacity: 0.8, display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span>
                    {c.profiles?.display_name ?? "Unknown"} • {new Date(c.created_at).toLocaleString()}
                  </span>

                  {user && user.id === c.author_id && (
                    <button onClick={() => deleteComment(c.id, c.author_id)} style={{ border: "none", background: "transparent", color: "crimson", cursor: "pointer" }}>
                      Delete
                    </button>
                  )}
                </div>
                <div style={{ whiteSpace: "pre-wrap", marginTop: 6 }}>{c.body}</div>
              </div>
            ))
          )}

          <hr style={{ margin: "24px 0" }} />

          <h3>Add a comment</h3>
          <form onSubmit={addComment} style={{ display: "grid", gap: 10 }}>
            <textarea rows={4} value={commentBody} onChange={(e)=>setCommentBody(e.target.value)} />
            <button type="submit">{user ? "Comment" : "Sign in to comment"}</button>
          </form>
        </>
      )}
    </main>
  );
}
