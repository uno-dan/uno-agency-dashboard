"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808]">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.11em] text-accent">
            Uno Digital
          </p>
          <h1 className="font-heading text-2xl font-bold text-[#f0f0f0] mt-1">Agency OS</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[13px] text-[#a0a0a0]">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-[#111] border-[#222] text-[#f0f0f0] focus:border-accent/50"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-[13px] text-[#a0a0a0]">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-[#111] border-[#222] text-[#f0f0f0] focus:border-accent/50"
            />
          </div>
          {error && (
            <p className="text-sm text-negative">{error}</p>
          )}
          <Button
            type="submit"
            className="w-full bg-accent hover:bg-accent-light text-white font-medium"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
