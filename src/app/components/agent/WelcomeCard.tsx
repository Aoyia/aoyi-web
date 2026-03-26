

interface WelcomeCardProps {
  onSuggestionClick: (text: string) => void;
}

const DEFAULT_SUGGESTIONS = [
  '帮我梳理今天要做的事',
  '把今天逾期的任务列出来',
  '新建一个今天下午要完成的任务',
];

export function WelcomeCard({ onSuggestionClick }: WelcomeCardProps) {
  return (
    <div data-testid="agent-welcome-card" className="flex flex-col gap-3 py-2">
      <div className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-slate-100">
        <p className="text-slate-700 text-sm leading-relaxed">
          你好！我是艾米，你的任务管理助手。我可以帮你查询、创建和管理任务，请直接告诉我你需要做什么。
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {DEFAULT_SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestionClick(s)}
            className="text-left bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 transition-colors cursor-pointer"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
