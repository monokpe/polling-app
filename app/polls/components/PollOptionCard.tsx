import { Card, CardContent } from "@/components/ui/card";

interface PollOptionCardProps {
  option: {
    id: string;
    option_text: string;
    vote_count?: number;
  };
  percentage: number;
  isSelected: boolean;
  hasVoted: boolean;
  onSelect: (id: string) => void;
}

export function PollOptionCard({
  option,
  percentage,
  isSelected,
  hasVoted,
  onSelect,
}: PollOptionCardProps) {
  return (
    <Card
      className={`hover:shadow-sm transition-all ${
        isSelected ? "ring-2 ring-blue-500" : ""
      }`}
    >
      <CardContent className="p-4">
        {hasVoted ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">{option.option_text}</span>
              <div className="text-right">
                <div className="font-semibold text-lg">
                  {option.vote_count || 0} vote
                  {(option.vote_count || 0) !== 1 ? "s" : ""}
                </div>
                <div className="text-sm text-foreground/60">{percentage}%</div>
              </div>
            </div>
            <div className="w-full bg-foreground/10 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        ) : (
          <div
            className={`flex items-center gap-3 cursor-pointer transition-colors ${
              isSelected
                ? "text-foreground"
                : "text-foreground/80 hover:text-foreground"
            }`}
            onClick={() => onSelect(option.id)}
            role="radio"
            aria-checked={isSelected}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onSelect(option.id);
            }}
          >
            <input
              type="radio"
              name="poll-option"
              id={option.id}
              checked={isSelected}
              onChange={() => onSelect(option.id)}
              className="w-4 h-4"
              aria-label={option.option_text}
            />
            <label
              htmlFor={option.id}
              className="font-medium cursor-pointer flex-1"
            >
              {option.option_text}
            </label>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
