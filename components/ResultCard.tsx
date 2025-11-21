import React, { useState } from 'react';
import { GenerationResult, SystemPrompt } from '../types';
import { Icons } from './Icons';

interface ResultCardProps {
  systemPrompt: SystemPrompt;
  result: GenerationResult;
}

export const ResultCard: React.FC<ResultCardProps> = ({ systemPrompt, result }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isPromptExpanded, setIsPromptExpanded] = useState(false);

  const handleCopy = async () => {
    if (result.output) {
      await navigator.clipboard.writeText(result.output);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="flex flex-col w-full min-w-[320px] md:min-w-[400px] lg:w-full max-w-xl h-full bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden shadow-xl flex-shrink-0">
      {/* Header: System Prompt Toggler */}
      <div 
        className="bg-zinc-800/80 border-b border-zinc-700 p-3 cursor-pointer hover:bg-zinc-800 transition-colors"
        onClick={() => setIsPromptExpanded(!isPromptExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            {isPromptExpanded ? <Icons.ChevronDown size={14} /> : <Icons.ChevronRight size={14} />}
            <span className="uppercase tracking-wider">System Prompt</span>
          </div>
        </div>
        
        {isPromptExpanded && (
          <div className="mt-2 pl-6 text-xs text-zinc-300 font-mono whitespace-pre-wrap break-words border-l-2 border-blue-500/30">
            {systemPrompt.content || <span className="text-zinc-600 italic">No system prompt provided (default model behavior)</span>}
          </div>
        )}
        {!isPromptExpanded && (
           <div className="mt-1 pl-6 text-xs text-zinc-500 font-mono truncate">
             {systemPrompt.content || "Default behavior"}
           </div>
        )}
      </div>

      {/* Body: Output */}
      <div className="flex-1 p-4 overflow-y-auto min-h-[300px] bg-[#1a1a1a] relative group">
        {result.isLoading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-3 animate-pulse">
            <Icons.Sparkles className="text-blue-500 animate-spin-slow" size={24} />
            <span className="text-xs text-blue-500 font-mono">Generating...</span>
          </div>
        ) : result.error ? (
          <div className="text-red-400 text-sm font-mono p-2 border border-red-900/50 bg-red-900/10 rounded">
            Error: {result.error}
          </div>
        ) : result.output ? (
          <div className="prose prose-invert prose-sm max-w-none font-mono text-sm whitespace-pre-wrap text-zinc-200 leading-relaxed">
            {result.output}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-zinc-600 text-sm font-mono">
            Waiting for generation...
          </div>
        )}
      </div>

      {/* Footer: Actions */}
      {result.output && !result.isLoading && (
        <div className="p-3 border-t border-zinc-800 bg-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-zinc-600 font-mono">
            <Icons.Clock size={12} />
            {formatDate(result.timestamp)}
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
          >
            {isCopied ? <Icons.Check size={14} className="text-green-500" /> : <Icons.Copy size={14} />}
            {isCopied ? "Copied" : "Copy"}
          </button>
        </div>
      )}
    </div>
  );
};