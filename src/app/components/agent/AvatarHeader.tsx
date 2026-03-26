import { SquarePen } from 'lucide-react';

interface AvatarHeaderProps {
  onNewSession?: () => void;
  isProcessing?: boolean;
}

export function AvatarHeader({ onNewSession, isProcessing }: AvatarHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-4">
      {/* Left: placeholder for symmetry */}
      <div className="w-8" />

      {/* Center: Avatar */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md">
          <span className="text-white text-base font-semibold select-none">艾</span>
        </div>
        <span className="text-xs text-slate-400 font-medium tracking-wide">艾米助手</span>
      </div>

      {/* Right: New session button */}
      <button
        onClick={onNewSession}
        disabled={isProcessing}
        title="新建会话"
        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <SquarePen size={17} strokeWidth={1.8} />
      </button>
    </div>
  );
}
