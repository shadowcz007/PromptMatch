import React from 'react';
import { Icons } from './Icons';

interface PromptInputCardProps {
  id: string;
  value: string;
  index: number;
  onChange: (id: string, value: string) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
}

export const PromptInputCard: React.FC<PromptInputCardProps> = ({
  id,
  value,
  index,
  onChange,
  onDelete,
  canDelete,
}) => {
  return (
    <div className="group relative flex items-start gap-3 p-4 bg-zinc-800/50 border border-zinc-700/50 rounded-lg hover:border-zinc-600 transition-colors">
      <div className="mt-3 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-mono text-zinc-500 border border-zinc-700">
        {index + 1}
      </div>
      <div className="flex-1">
        <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
          System Prompt {index + 1}
        </label>
        <textarea
          value={value}
          onChange={(e) => onChange(id, e.target.value)}
          placeholder="e.g., You are a senior Python engineer. Answer succinctly."
          className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-600 resize-none focus:outline-none font-mono leading-relaxed h-20"
        />
      </div>
      {canDelete && (
        <button
          onClick={() => onDelete(id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-zinc-500 hover:text-red-400 hover:bg-zinc-700/50 rounded"
          title="Remove this system prompt"
        >
          <Icons.X size={16} />
        </button>
      )}
    </div>
  );
};