import "@/styles/globals.css";
import { SupabaseProvider } from "@/contexts/SupabaseClient";
import NavBar from "@/components/NavBar";

export default function App({ Component, pageProps }) {
  return (
    <SupabaseProvider>
      <div className="min-h-screen bg-gradient-to-br from-white to-brand-50 dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white">
        <NavBar />
        <main className="mx-auto max-w-6xl px-4 py-8">
          <Component {...pageProps} />
        </main>
      </div>
    </SupabaseProvider>
  );
}
