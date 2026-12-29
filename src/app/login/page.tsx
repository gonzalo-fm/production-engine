"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    const supabase = supabaseBrowser();
    if (!supabase) {
      setError("Supabase URL and anon key are not set yet. The sample dashboard stays available while those are missing.");
      return;
    }
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { hd: "tobioshop.com", prompt: "select_account" },
      },
    });
    if (authError) setError(authError.message);
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="logo" style={{ color: "#16352e", padding: 0 }}>tobio&apos;s</div>
        <h1 style={{ fontFamily: "var(--font-serif), Georgia, serif", marginBottom: 8 }}>Production Engine</h1>
        <p className="sub">Sign in with a @tobioshop.com Google account.</p>
        <button className="btn" style={{ marginTop: 18 }} onClick={signIn}>Continue with Google</button>
        {process.env.NEXT_PUBLIC_ALLOW_SAMPLE_PREVIEW === "true" ? (
          <p style={{ marginTop: 16 }}><a href="/overview">Open the sample dashboard</a></p>
        ) : null}
        {error ? <p className="banner" style={{ marginTop: 16 }}>{error}</p> : null}
      </div>
    </div>
  );
}
