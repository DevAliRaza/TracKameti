import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useSupabase } from "@/contexts/SupabaseClient";
import Loader from "@/components/Loader";

export default function AdminPage() {
  const router = useRouter();
  const { session, supabase, isLoading } = useSupabase();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [duration, setDuration] = useState(12);
  const [participantNames, setParticipantNames] = useState("");
  const [creating, setCreating] = useState(false);
  const [kametis, setKametis] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!session) return;
    let ignore = false;

    async function load() {
      setLoadingData(true);
      
      // Get all kametis with creator info and participant count
      const { data: kametisData, error } = await supabase
        .from("kametis")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (!error && kametisData) {
        // Get participant counts for each kameti
        const kametisWithCounts = await Promise.all(
          kametisData.map(async (kameti) => {
            const { count } = await supabase
              .from("kameti_participants")
              .select("*", { count: "exact", head: true })
              .eq("kameti_id", kameti.id);
            
            return {
              ...kameti,
              participant_count: count || 0
            };
          })
        );
        
        if (!ignore) {
          setKametis(kametisWithCounts);
        }
      }
      
      if (!ignore) {
        setLoadingData(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [session, supabase]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const { data: kameti, error } = await supabase
        .from("kametis")
        .insert({
          title,
          amount_per_cycle: Number(amount),
          frequency,
          duration_months: Number(duration),
          created_by: session.user.id,
        })
        .select()
        .single();
      if (error) throw error;

      const nameList = participantNames
        .split(/[,\n]/)
        .map((name) => name.trim())
        .filter(Boolean);

      if (nameList.length > 0) {
        const participants = nameList.map((name) => ({
          kameti_id: kameti.id,
          participant_name: name,
          status: "pending",
        }));
        await supabase.from("kameti_participants").insert(participants);
      }

      setTitle("");
      setAmount("");
      setParticipantNames("");
      setKametis((prev) => [kameti, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  }

  if (isLoading) return <Loader label="Preparing session" />;
  if (!session) {
    router.push('/login');
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Create and manage kametis for your community</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Create New Kameti</h2>
            <form onSubmit={handleCreate} className="glass dark:glass-dark rounded-2xl p-6 shadow-floating">
              <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Kameti Title</label>
              <input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                required 
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter kameti title"
                disabled={creating}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amount per cycle</label>
              <input 
                type="number" 
                min="0" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                required 
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter amount"
                disabled={creating}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Frequency</label>
              <select 
                value={frequency} 
                onChange={(e) => setFrequency(e.target.value)} 
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                disabled={creating}
              >
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Duration (months)</label>
              <input 
                type="number" 
                min="1" 
                value={duration} 
                onChange={(e) => setDuration(e.target.value)} 
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter duration"
                disabled={creating}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Participant names</label>
              <textarea 
                value={participantNames} 
                onChange={(e) => setParticipantNames(e.target.value)} 
                rows={4} 
                placeholder="Ali Ahmed, Sara Khan, Ahmed Ali" 
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 resize-none"
                disabled={creating}
              />
              <p className="text-xs text-gray-500 mt-1">Separate names with commas</p>
            </div>
            <button 
              disabled={creating} 
              className="btn-primary w-full px-6 py-3 rounded-xl text-white font-semibold text-lg shadow-button disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {creating ? (
                <>
                  <div className="spinner"></div>
                  Creating Kameti...
                </>
              ) : (
                <>
                  Create Kameti
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </>
              )}
            </button>
              </div>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
        <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Existing Kametis</h2>
        {loadingData ? (
          <div className="flex items-center justify-center py-12">
            <Loader label="Loading kametis" />
          </div>
        ) : kametis.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No kametis yet</h3>
            <p className="text-gray-600 dark:text-gray-400">Create your first kameti to get started</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {kametis.map((k, index) => (
              <div key={k.id} className="card-hover rounded-2xl border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-6 shadow-card animate-fadeIn" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{k.title}</h3>
                    <div className="flex items-center gap-4 mb-3">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                        </svg>
                        {k.frequency}
                      </span>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" clipRule="evenodd" />
                        </svg>
                        {k.participant_count} participants
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Created on {new Date(k.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-brand-600 dark:text-brand-400">Rs {k.amount_per_cycle}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">per cycle</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
