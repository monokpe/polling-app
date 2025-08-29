'use client'

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

type Poll = {
  id: string;
  question: string;
};

export default function PollsPage() {
  const [polls, setPolls] = useState<Poll[]>([]);

  useEffect(() => {
    const fetchPolls = async () => {
      const { data, error } = await supabase
        .from("polls")
        .select("id, question")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching polls:", error);
        return;
      }
      setPolls(data);
    };

    fetchPolls();
  }, []);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Polls</h1>
        <Link href="/polls/new" className="text-sm underline">
          Create new
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {polls.map((poll) => (
          <Link key={poll.id} href={`/polls/${poll.id}`}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{poll.question}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
