

interface ErrorCardProps {
  message: string;
  code?: string;
}

export function ErrorCard({ message, code }: ErrorCardProps) {
  const isDisconnect = code === 'DISCONNECT';

  return (
    <div className={`flex items-start gap-3 rounded-xl px-4 py-3 border ${
      isDisconnect
        ? 'bg-slate-50 border-slate-200'
        : 'bg-red-50 border-red-200'
    }`}>
      <span className="flex-shrink-0 mt-0.5">
        {isDisconnect ? (
          <svg className="w-4 h-4 text-slate-400" viewBox="0 0 16 16" fill="none">
            <path d="M2 8a6 6 0 0112 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M5 11l-2 2m8-2l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-red-400" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 5v3.5M8 11h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <p className={`text-xs leading-relaxed ${isDisconnect ? 'text-slate-500' : 'text-red-600'}`}>
        {message}
      </p>
    </div>
  );
}
