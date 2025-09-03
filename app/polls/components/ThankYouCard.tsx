import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ThankYouCard() {
  return (
    <div className="mt-8 text-center">
      <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
        <CardContent className="p-6 text-center">
          <div className="text-green-600 dark:text-green-400 font-medium mb-2 text-lg">
            ✓ Thank you for voting!
          </div>
          <div className="text-sm text-foreground/60">
            Your vote has been recorded. You can see the results above.
          </div>
          <div className="mt-4">
            <Link href="/polls">
              <Button variant="outline" size="sm">
                View All Polls
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
