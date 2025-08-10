import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Loader from "@/components/Loader";
import { useSupabase } from "@/contexts/SupabaseClient";
import KametiCard from "@/components/KametiCard";

export default function DashboardPage() {
  const router = useRouter();
  const { session, supabase, isLoading } = useSupabase();
  const [kametis, setKametis] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!session) return;
    let ignore = false;

    async function load() {
      setLoadingData(true);
      
      // Get all kametis with their participants
      const { data: kametisData, error: kametisError } = await supabase
        .from("kametis")
        .select("*")
        .order("created_at", { ascending: false });

      if (kametisError) {
        console.error("Error loading kametis:", kametisError);
        setLoadingData(false);
        return;
      }

      // Get participants for each kameti
      const kametisWithParticipants = await Promise.all(
        kametisData.map(async (kameti) => {
          const { data: participants } = await supabase
            .from("kameti_participants")
            .select("*")
            .eq("kameti_id", kameti.id);
          
          return {
            ...kameti,
            participants: participants || []
          };
        })
      );

      if (!ignore) {
        setKametis(kametisWithParticipants);
        setLoadingData(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [session, supabase]);

  async function handleToggleStatus(participantId, nextStatus, kametiCreatorId) {
    // Only allow the creator to update status
    if (kametiCreatorId !== session.user.id) {
      alert("Only the kameti creator can update payment status");
      return;
    }

    const { error } = await supabase
      .from("kameti_participants")
      .update({ status: nextStatus })
      .eq("id", participantId);
    if (!error) {
      setKametis((prev) =>
        prev.map((k) => ({
          ...k,
          participants: k.participants.map((p) =>
            p.id === participantId ? { ...p, status: nextStatus } : p
          ),
        }))
      );
    }
  }

  if (isLoading) return <Loader label="Preparing session" />;
  if (!session) {
    router.push('/login');
    return null;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Your Kametis</h2>
      {loadingData ? (
        <Loader label="Loading kametis" />
      ) : kametis.length === 0 ? (
        <p className="text-sm text-gray-600 dark:text-gray-400">No kameti yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {kametis.map((k) => (
            <KametiCard 
              key={k.id} 
              kameti={k} 
              onToggleStatus={handleToggleStatus}
              isCreator={k.created_by === session.user.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
