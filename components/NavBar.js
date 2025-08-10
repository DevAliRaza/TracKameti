import Link from "next/link";
import { useSupabase } from "@/contexts/SupabaseClient";
import { useState, useEffect } from "react";

export default function NavBar() {
  const { session, supabase } = useSupabase();
  const [hasCreatedKametis, setHasCreatedKametis] = useState(false);

  useEffect(() => {
    if (!session) return;

    async function checkIfCreator() {
      const { count } = await supabase
        .from("kametis")
        .select("*", { count: "exact", head: true })
        .eq("created_by", session.user.id);
      
      setHasCreatedKametis(count > 0);
    }

    checkIfCreator();
  }, [session, supabase]);

  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-white/60 dark:bg-gray-950/40 border-b border-black/10 dark:border-white/10">
      <nav className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg">
          TracKameti
        </Link>
        <div className="flex items-center gap-3">
          {session ? (
            <>
              <Link href="/dashboard" className="text-sm px-3 py-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10">
                Dashboard
              </Link>
              {hasCreatedKametis && (
                <Link href="/admin" className="text-sm px-3 py-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10">
                  Admin
                </Link>
              )}
              <button
                onClick={() => supabase.auth.signOut()}
                className="text-sm px-3 py-1.5 rounded-md bg-red-500/90 text-white hover:bg-red-600"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm px-3 py-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10">
                Login
              </Link>
              <Link href="/signup" className="text-sm px-3 py-1.5 rounded-md bg-brand-600 text-white hover:bg-brand-700">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
