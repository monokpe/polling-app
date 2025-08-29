import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewPollPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Create a new poll</h1>
      <form className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="question">Question</Label>
          <Input
            id="question"
            name="question"
            placeholder="What should we vote on?"
          />
        </div>
        <div className="space-y-2">
          <Label>Options</Label>
          <div className="space-y-2">
            <Input name="option-1" placeholder="Option 1" />
            <Input name="option-2" placeholder="Option 2" />
          </div>
        </div>
        <div className="flex gap-3">
          <Button type="submit">Create</Button>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
