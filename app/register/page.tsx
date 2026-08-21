"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Account created successfully! Please check your email.");
    router.push("/login");
  };

  const handleGoogleSignup = async () => {
    setGoogleLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setGoogleLoading(false);
      alert(error.message);
    }
  };

  return (
    <main className="min-h-screen bg-black flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md">

        {/* Register Card */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8 shadow-2xl">

          {/* Create Account Heading */}
          <div className="text-center mb-2">
            <h1 className="text-3xl font-semibold text-white">
              Create Account
            </h1>
          </div>
          <p className="text-center text-zinc-500 text-sm mt-3 mb-7">
            Create your account to continue
          </p>

          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={googleLoading || loading}
            className="w-full h-12 rounded-xl bg-white hover:bg-zinc-100 text-black font-medium transition flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {googleLoading ? (
              "Connecting..."
            ) : (
              <>
                <span className="text-lg font-bold">G</span>
                Continue with Google
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 my-7">
            <div className="h-px bg-zinc-800 flex-1" />

            <span className="text-xs text-zinc-600 uppercase tracking-wider">
              Or
            </span>

            <div className="h-px bg-zinc-800 flex-1" />
          </div>

          {/* Register Form */}
          <form onSubmit={handleRegister} className="space-y-5">

            {/* Full Name */}
            <div>
              <label className="block text-sm text-zinc-300 mb-2">
                Full Name
              </label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading || googleLoading}
                className="w-full h-12 rounded-xl bg-zinc-900 border border-zinc-800 px-4 text-white placeholder:text-zinc-600 outline-none transition focus:border-yellow-400 disabled:opacity-50"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm text-zinc-300 mb-2">
                Email Address
              </label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || googleLoading}
                className="w-full h-12 rounded-xl bg-zinc-900 border border-zinc-800 px-4 text-white placeholder:text-zinc-600 outline-none transition focus:border-yellow-400 disabled:opacity-50"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-zinc-300 mb-2">
                Password
              </label>

              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading || googleLoading}
                className="w-full h-12 rounded-xl bg-zinc-900 border border-zinc-800 px-4 text-white placeholder:text-zinc-600 outline-none transition focus:border-yellow-400 disabled:opacity-50"
              />

              <p className="text-xs text-zinc-600 mt-2">
                Password must be at least 6 characters.
              </p>
            </div>

            {/* Create Account Button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full h-12 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          {/* Login */}
          <div className="border-t border-zinc-800 mt-7 pt-6 text-center">
            <p className="text-sm text-zinc-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-yellow-400 hover:text-yellow-300 transition font-medium"
              >
                Login
              </Link>
            </p>
          </div>
        </div>

        {/* Back Home */}
        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-sm text-zinc-600 hover:text-zinc-300 transition"
          >
            ← Back to Kalingo Aroma
          </Link>
        </div>
      </div>
    </main>
  );
}