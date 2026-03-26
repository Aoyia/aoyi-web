

interface SuggestionChipRowProps {
  suggestions: string[];
  onSelect: (text: string) => void;
}

export function SuggestionChipRow({ suggestions, onSelect }: SuggestionChipRowProps) {
  if (!suggestions?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {suggestions.map((s) => (
        <button
          key={s}
          onClick={() => onSelect(s)}
          className="text-xs bg-violet-50 hover:bg-violet-100 active:bg-violet-200 text-violet-700 border border-violet-200 rounded-full px-3 py-1.5 transition-colors cursor-pointer"
        >
          {s}
        </button>
      ))}
    </div>
  );
}
