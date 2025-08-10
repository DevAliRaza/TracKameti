import { useState } from "react";
import { useRouter } from "next/router";
import { useSupabase } from "@/contexts/SupabaseClient";
import Modal from "@/components/Modal";

export default function AuthForm({ mode = "signin", onSuccess }) {
  const router = useRouter();
  const { supabase } = useSupabase();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSignupSuccess, setShowSignupSuccess] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      let result;
      if (isSignup) {
        result = await supabase.auth.signUp({ email, password });
      } else {
        result = await supabase.auth.signInWithPassword({ email, password });
      }

      if (result.error) throw result.error;
      
      // Handle redirects based on mode
      if (isSignup) {
        // Ensure no session after signup so user must sign in explicitly
        await supabase.auth.signOut();
        // Show animated modal and redirect on confirm/close
        setShowSignupSuccess(true);
      } else {
        // After login, redirect to dashboard
        router.push('/dashboard');
      }
      
      onSuccess?.();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-xl animate-scaleIn">
        <form
          onSubmit={handleSubmit}
          className="glass dark:glass-dark rounded-2xl p-10 shadow-floating"
        >
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">
              {isSignup ? "Create Account" : "Welcome Back"}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              {isSignup ? "Join TracKameti to manage your kametis" : "Sign in to your account"}
            </p>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-base font-medium text-gray-700 dark:text-gray-300 mb-3">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-base"
                placeholder="Enter your email address"
                disabled={isLoading}
              />
            </div>
            
            <div>
              <label className="block text-base font-medium text-gray-700 dark:text-gray-300 mb-3">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-base"
                placeholder="Enter your password"
                disabled={isLoading}
              />
            </div>
          </div>
          
          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-base text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
          
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full mt-8 px-8 py-4 rounded-xl text-white font-semibold text-lg shadow-button disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                {isSignup ? "Creating Account..." : "Signing In..."}
              </>
            ) : (
              <>
                {isSignup ? "Create Account" : "Sign In"}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>

      <Modal
        open={showSignupSuccess}
        title="Account created!"
        description="Your TracKameti account was created successfully. Please sign in to continue."
        primaryText="Go to Sign In"
        onPrimary={() => router.push('/login')}
        onClose={() => router.push('/login')}
      />
    </div>
  );
}
