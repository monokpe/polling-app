"use client";

import { useAuth } from "@/app/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";

type PollOption = {
  id: string;
  option_text: string;
};

type Poll = {
  id: string;
  question: string;
  created_by: string;
  options: PollOption[];
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function EditPollPage({ params }: PageProps) {
  const { id } = use(params);
  const { user, loading } = useAuth();
  const router = useRouter();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<PollOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/sign-in");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        // Fetch poll details
        const { data: pollData, error: pollError } = await supabase
          .from("polls")
          .select("id, question, created_by")
          .eq("id", id)
          .single();

        if (pollError) {
          console.error("Error fetching poll:", pollError);
          router.push("/polls");
          return;
        }

        // Check if user owns this poll
        if (pollData.created_by !== user?.id) {
          alert("You can only edit your own polls.");
          router.push("/polls");
          return;
        }

        // Fetch poll options
        const { data: optionsData, error: optionsError } = await supabase
          .from("poll_options")
          .select("id, option_text")
          .eq("poll_id", id)
          .order("id");

        if (optionsError) {
          console.error("Error fetching options:", optionsError);
          return;
        }

        setPoll(pollData);
        setQuestion(pollData.question);
        setOptions(optionsData);
      } catch (error) {
        console.error("Error fetching poll:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user && id) {
      fetchPoll();
    }
  }, [user, id, router]);

  if (loading || isLoading) {
    return <div className="mx-auto w-full max-w-2xl px-4 py-8">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        Redirecting to sign in...
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8">Poll not found.</div>
    );
  }

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], option_text: value };
    setOptions(newOptions);
  };

  const addOption = () => {
    setOptions([...options, { id: `temp-${Date.now()}`, option_text: "" }]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) {
      alert("A poll must have at least 2 options.");
      return;
    }
    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!question.trim() || options.some((opt) => !opt.option_text.trim())) {
      alert("Please fill out the question and all options.");
      return;
    }

    setIsSaving(true);

    try {
      // Update the poll question
      const { error: pollError } = await supabase
        .from("polls")
        .update({ question })
        .eq("id", id);

      if (pollError) {
        console.error("Error updating poll:", pollError);
        alert("Failed to update poll. Please try again.");
        return;
      }

      // Get existing option IDs to track what to delete
      const existingOptionIds = options
        .filter((opt) => !opt.id.startsWith("temp-"))
        .map((opt) => opt.id);

      // Delete options that are no longer present
      const { error: deleteError } = await supabase
        .from("poll_options")
        .delete()
        .eq("poll_id", id)
        .not("id", "in", `(${existingOptionIds.join(",")})`);

      if (deleteError) {
        console.error("Error deleting old options:", deleteError);
      }

      // Update existing options and insert new ones
      for (const option of options) {
        if (option.id.startsWith("temp-")) {
          // Insert new option
          const { error: insertError } = await supabase
            .from("poll_options")
            .insert({
              poll_id: id,
              option_text: option.option_text,
            });

          if (insertError) {
            console.error("Error inserting option:", insertError);
          }
        } else {
          // Update existing option
          const { error: updateError } = await supabase
            .from("poll_options")
            .update({ option_text: option.option_text })
            .eq("id", option.id);

          if (updateError) {
            console.error("Error updating option:", updateError);
          }
        }
      }

      alert("Poll updated successfully!");
      router.push("/polls");
    } catch (error) {
      console.error("Unexpected error:", error);
      alert("An unexpected error occurred. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Edit Poll</h1>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="question">Question</Label>
          <Input
            id="question"
            name="question"
            placeholder="What should we vote on?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Options</Label>
          <div className="space-y-2">
            {options.map((option, index) => (
              <div key={option.id} className="flex items-center gap-2">
                <Input
                  name={`option-${index}`}
                  placeholder={`Option ${index + 1}`}
                  value={option.option_text}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                />
                {options.length > 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => removeOption(index)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={addOption}
            className="mt-2"
          >
            Add Option
          </Button>
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
