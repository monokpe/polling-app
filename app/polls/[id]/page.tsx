"use client";

import { useAuth } from "@/app/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useEffect, useState, use } from "react";

type PollOption = {
  id: string;
  option_text: string;
  votes: number;
};

type Poll = {
  id: string;
  question: string;
  options: PollOption[];
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function PollDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { user } = useAuth();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    const fetchPoll = async () => {
      const { data: pollData, error: pollError } = await supabase
        .from("polls")
        .select("id, question")
        .eq("id", id)
        .single();

      if (pollError) {
        console.error("Error fetching poll:", pollError);
        return;
      }

      const { data: optionsData, error: optionsError } = await supabase
        .from("poll_options")
        .select("id, option_text, votes")
        .eq("poll_id", id);

      if (optionsError) {
        console.error("Error fetching options:", optionsError);
        return;
      }

      setPoll({ ...pollData, options: optionsData });
    };

    const checkIfVoted = async () => {
      if (user) {
        const { data, error } = await supabase
          .from("votes")
          .select("id")
          .eq("poll_id", id)
          .eq("user_id", user.id)
          .single();

        if (data) {
          setHasVoted(true);
        }
      }
    };

    fetchPoll();
    checkIfVoted();
  }, [id, user]);

  const handleVote = async () => {
    if (!selectedOption || !user) {
      alert("Please select an option to vote.");
      return;
    }

    // Record the vote
    const { error: voteError } = await supabase.from("votes").insert({
      poll_id: id,
      option_id: selectedOption,
      user_id: user.id,
    });

    if (voteError) {
      console.error("Error casting vote:", voteError);
      alert("You have already voted on this poll.");
      return;
    }

    // Increment the vote count
    const { data: option } = await supabase
      .from("poll_options")
      .select("votes")
      .eq("id", selectedOption)
      .single();

    if (option) {
      const { error: updateError } = await supabase
        .from("poll_options")
        .update({ votes: option.votes + 1 })
        .eq("id", selectedOption);

      if (updateError) {
        console.error("Error updating vote count:", updateError);
        return;
      }
    }

    setHasVoted(true);
    // Refresh poll data to show new vote count
    const { data: optionsData } = await supabase
      .from("poll_options")
      .select("id, option_text, votes")
      .eq("poll_id", id);
    if (poll && optionsData) {
      setPoll({ ...poll, options: optionsData });
    }
  };

  if (!poll) {
    return <div>Loading poll...</div>;
  }

  const totalVotes = poll.options.reduce(
    (acc, option) => acc + option.votes,
    0
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-2">{poll.question}</h1>
      <div className="space-y-4 mt-6">
        {poll.options.map((option) => {
          const percentage =
            totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
          return (
            <div key={option.id}>
              {hasVoted ? (
                <div className="flex items-center justify-between">
                  <span>{option.option_text}</span>
                  <span>{option.votes} vote(s)</span>
                </div>
              ) : (
                <div
                  className={`flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors ${
                    selectedOption === option.id 
                      ? "bg-foreground/10 text-foreground border border-foreground/20" 
                      : "hover:bg-foreground/5 text-foreground/80 hover:text-foreground"
                  }`}
                  onClick={() => setSelectedOption(option.id)}
                >
                  <input
                    type="radio"
                    name="poll-option"
                    id={option.id}
                    checked={selectedOption === option.id}
                    onChange={() => setSelectedOption(option.id)}
                  />
                  <label htmlFor={option.id}>{option.option_text}</label>
                </div>
              )}
              {hasVoted && (
                <div className="w-full bg-foreground/10 rounded-full h-2.5 mt-2">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {!hasVoted && (
        <Button
          onClick={handleVote}
          className="mt-6"
          disabled={!selectedOption}
        >
          Vote
        </Button>
      )}
    </div>
  );
}
