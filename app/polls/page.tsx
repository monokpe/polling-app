"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/app/contexts/AuthContext";
import { useEffect, useState } from "react";

type Poll = {
  id: string;
  question: string;
  created_at: string;
  created_by: string;
  options_count: number;
  total_votes: number;
};

export default function PollsPage() {
  const { user } = useAuth();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        // Fetch polls with options count and total votes
        const { data: pollsData, error: pollsError } = await supabase
          .from("polls")
          .select(
            `
            id, 
            question, 
            created_at, 
            created_by
          `
          )
          .order("created_at", { ascending: false });

        if (pollsError) {
          console.error("Error fetching polls:", pollsError);
          return;
        }

        // Fetch options count and votes for each poll
        const pollsWithDetails = await Promise.all(
          pollsData.map(async (poll) => {
            // Get options count
            const { count: optionsCount } = await supabase
              .from("poll_options")
              .select("*", { count: "exact", head: true })
              .eq("poll_id", poll.id);

            // Get total votes
            const { count: totalVotes } = await supabase
              .from("votes")
              .select("*", { count: "exact", head: true })
              .eq("poll_id", poll.id);

            return {
              ...poll,
              options_count: optionsCount || 0,
              total_votes: totalVotes || 0,
            };
          })
        );

        setPolls(pollsWithDetails);
      } catch (error) {
        console.error("Error fetching polls:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, []);

  const handleDeletePoll = async (pollId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this poll? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      // Delete votes first (foreign key constraint)
      await supabase.from("votes").delete().eq("poll_id", pollId);

      // Delete poll options
      await supabase.from("poll_options").delete().eq("poll_id", pollId);

      // Delete the poll
      const { error } = await supabase.from("polls").delete().eq("id", pollId);

      if (error) {
        console.error("Error deleting poll:", error);
        alert("Failed to delete poll. Please try again.");
        return;
      }

      // Remove from local state
      setPolls(polls.filter((poll) => poll.id !== pollId));
      alert("Poll deleted successfully!");
    } catch (error) {
      console.error("Error deleting poll:", error);
      alert("An error occurred while deleting the poll.");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8">
        <div className="text-center">Loading polls...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Polls</h1>
        <Link href="/polls/new">
          <Button>Create new poll</Button>
        </Link>
      </div>

      {polls.length === 0 ? (
        <div className="text-center py-12 text-foreground/60">
          <p className="text-lg mb-2">No polls yet</p>
          <p>Create your first poll to get started!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {polls.map((poll) => (
            <Card
              key={poll.id}
              className="h-full hover:shadow-md transition-shadow"
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg leading-tight">
                    {poll.question}
                  </CardTitle>
                  {user && poll.created_by === user.id && (
                    <div className="flex gap-2 ml-2">
                      <Link href={`/polls/${poll.id}/edit`}>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeletePoll(poll.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm text-foreground/70">
                    <span>{poll.options_count} options</span>
                    <span>{poll.total_votes} votes</span>
                  </div>
                  <div className="text-xs text-foreground/50">
                    Created {formatDate(poll.created_at)}
                  </div>
                  <Link href={`/polls/${poll.id}`}>
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      View Poll
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
