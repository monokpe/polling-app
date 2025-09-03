"use client";
import { use } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { usePollDetail } from "../components/usePollDetail";
import { PollOptionCard } from "../components/PollOptionCard";
import { ThankYouCard } from "../components/ThankYouCard";

type PageProps = {
  params: Promise<{ id: string }>;
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getVotePercentage(voteCount: number, totalVotes?: number) {
  if (!totalVotes || totalVotes === 0) return 0;
  return Math.round((voteCount / totalVotes) * 100);
}

export default function PollDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { user } = useAuth();
  const {
    poll,
    selectedOption,
    setSelectedOption,
    hasVoted,
    loading,
    error,
    submitting,
    handleVote,
  } = usePollDetail(id, user);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8" aria-live="polite">
        <div className="text-center">
          <div className="text-lg mb-2">Loading poll...</div>
          <div className="text-sm text-foreground/60">
            Please wait while we fetch the poll details.
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8" aria-live="assertive">
        <div className="text-center">
          <div className="text-lg mb-2 text-red-600">Error: {error}</div>
          <Link href="/polls">
            <Button variant="outline">Back to Polls</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <div className="text-center">
          <div className="text-lg mb-2">Poll not found</div>
          <Link href="/polls">
            <Button variant="outline">Back to Polls</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-6">
        <Link
          href="/polls"
          className="text-sm text-foreground/60 hover:underline"
        >
          ← Back to Polls
        </Link>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">{poll.question}</CardTitle>
          <div className="text-sm text-foreground/60">
            Created {formatDate(poll.created_at)}
            {poll.total_votes !== undefined && (
              <span className="ml-4">
                • {poll.total_votes} total vote
                {poll.total_votes !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">
          {hasVoted ? "Poll Results" : "Vote Options"}
        </h2>

        {poll.options.length === 0 ? (
          <div className="text-center py-8 text-foreground/60">
            No options available for this poll.
          </div>
        ) : (
          <div
            className="space-y-3"
            role="radiogroup"
            aria-label="Poll Options"
          >
            {poll.options.map((option) => (
              <PollOptionCard
                key={option.id}
                option={option}
                percentage={getVotePercentage(
                  option.vote_count || 0,
                  poll.total_votes
                )}
                isSelected={selectedOption === option.id}
                hasVoted={hasVoted}
                onSelect={setSelectedOption}
              />
            ))}
          </div>
        )}
      </div>

      {!hasVoted && poll.options.length > 0 && (
        <div className="mt-8 text-center">
          <Button
            onClick={handleVote}
            disabled={!selectedOption || submitting}
            size="lg"
            className="px-8"
          >
            {submitting
              ? "Recording Vote..."
              : selectedOption
              ? "Submit Vote"
              : "Select an option to vote"}
          </Button>
        </div>
      )}

      {hasVoted && <ThankYouCard />}
    </div>
  );
}
