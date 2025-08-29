import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PollsPage() {
  const samplePolls = [
    { id: "1", question: "What's your favorite programming language?" },
    { id: "2", question: "Tabs or spaces?" },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Polls</h1>
        <Link href="/polls/new" className="text-sm underline">
          Create new
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {samplePolls.map((poll) => (
          <Link key={poll.id} href={`/polls/${poll.id}`}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{poll.question}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/70">
                  2 options • 12 votes
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
