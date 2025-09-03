import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export type PollOption = {
  id: string;
  option_text: string;
  vote_count?: number;
};

export type Poll = {
  id: string;
  question: string;
  created_at: string;
  options: PollOption[];
  total_votes?: number;
};

export function usePollDetail(id: string, user: any) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchPoll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data: pollData, error: pollError } = await supabase
        .from("polls")
        .select("id, question, created_at")
        .eq("id", id)
        .single();
      if (pollError) {
        setError("Poll not found");
        return;
      }
      const { data: optionsData, error: optionsError } = await supabase
        .from("poll_options")
        .select(`id, option_text, votes!inner(count)`)
        .eq("poll_id", id)
        .order("id");
      if (optionsError) {
        setError("Failed to load poll options");
        return;
      }
      const totalVotes = optionsData.reduce(
        (sum: number, option: any) => sum + (option.votes?.[0]?.count || 0),
        0
      );
      const formattedOptions = optionsData.map((option: any) => ({
        id: option.id,
        option_text: option.option_text,
        vote_count: option.votes?.[0]?.count || 0,
      }));
      setPoll({
        ...pollData,
        options: formattedOptions,
        total_votes: totalVotes,
      });
      if (user) {
        const { data: voteData } = await supabase
          .from("votes")
          .select("id")
          .eq("poll_id", id)
          .eq("user_id", user.id)
          .single();
        if (voteData) setHasVoted(true);
      }
    } catch (err) {
      setError("An error occurred while loading the poll");
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    if (id) fetchPoll();
  }, [id, user, fetchPoll]);

  const handleVote = useCallback(async () => {
    if (!selectedOption || !user) {
      alert("Please select an option to vote.");
      return;
    }
    try {
      setSubmitting(true);
      const { error: voteError } = await supabase.from("votes").insert({
        poll_id: id,
        option_id: selectedOption,
        user_id: user.id,
      });
      if (voteError) {
        if (voteError.code === "23505") {
          alert("You have already voted on this poll.");
        } else {
          alert("Failed to record vote. Please try again.");
        }
        return;
      }
      setHasVoted(true);
      await fetchPoll();
      alert("Vote recorded successfully!");
    } catch {
      alert("An error occurred while recording your vote.");
    } finally {
      setSubmitting(false);
    }
  }, [selectedOption, user, id, fetchPoll]);

  return {
    poll,
    selectedOption,
    setSelectedOption,
    hasVoted,
    loading,
    error,
    submitting,
    handleVote,
  };
}
