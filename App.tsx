import React, { useState, useCallback } from 'react';
import { Icons } from './components/Icons';
import { PromptInputCard } from './components/PromptInputCard';
import { ResultCard } from './components/ResultCard';
import { SystemPrompt, GenerationResult } from './types';
import { generateResponse } from './services/geminiService';

const MAX_SYSTEM_PROMPTS = 5;

const generateId = () => Math.random().toString(36).substring(2, 9);

export default function App() {
  const [userPrompt, setUserPrompt] = useState('');
  const [systemPrompts, setSystemPrompts] = useState<SystemPrompt[]>([
    { id: generateId(), content: '' },
    { id: generateId(), content: '' }
  ]);
  const [results, setResults] = useState<Record<string, GenerationResult>>({});
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);

  // System Prompt Management
  const addSystemPrompt = () => {
    if (systemPrompts.length < MAX_SYSTEM_PROMPTS) {
      setSystemPrompts([...systemPrompts, { id: generateId(), content: '' }]);
    }
  };

  const removeSystemPrompt = (id: string) => {
    if (systemPrompts.length > 1) {
      setSystemPrompts(systemPrompts.filter(p => p.id !== id));
      // Clean up result for deleted prompt
      const newResults = { ...results };
      delete newResults[id];
      setResults(newResults);
    }
  };

  const updateSystemPrompt = (id: string, content: string) => {
    setSystemPrompts(systemPrompts.map(p => p.id === id ? { ...p, content } : p));
  };

  // Generation Logic
  const handleGenerate = useCallback(async () => {
    if (!userPrompt.trim()) return;

    setIsGlobalLoading(true);
    
    // Initialize loading states for current prompts
    const loadingResults: Record<string, GenerationResult> = {};
    systemPrompts.forEach(p => {
      loadingResults[p.id] = {
        systemPromptId: p.id,
        output: null,
        timestamp: Date.now(),
        isLoading: true,
        error: null
      };
    });
    setResults(loadingResults);

    // Execute requests in parallel
    await Promise.all(
      systemPrompts.map(async (prompt) => {
        try {
          const output = await generateResponse(userPrompt, prompt.content);
          setResults(prev => ({
            ...prev,
            [prompt.id]: {
              systemPromptId: prompt.id,
              output,
              timestamp: Date.now(),
              isLoading: false,
              error: null
            }
          }));
        } catch (err) {
          setResults(prev => ({
            ...prev,
            [prompt.id]: {
              systemPromptId: prompt.id,
              output: null,
              timestamp: Date.now(),
              isLoading: false,
              error: err instanceof Error ? err.message : 'Generation failed'
            }
          }));
        }
      })
    );

    setIsGlobalLoading(false);
  }, [userPrompt, systemPrompts]);

  return (
    <div className="flex flex-col h-screen bg-[#111111] text-zinc-100 overflow-hidden">
      
      {/* Top Section: Inputs (Scrollable vertically if needed) */}
      <div className="flex-none p-6 md:p-8 border-b border-zinc-800 bg-[#1a1a1a] z-10 shadow-lg max-h-[50vh] overflow-y-auto custom-scrollbar">
        <div className="max-w-7xl mx-auto w-full space-y-6">
          
          {/* Header & User Prompt */}
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="md:w-1/3 flex-shrink-0">
              <h1 className="text-xl font-bold tracking-tight text-white mb-2 flex items-center gap-2">
                <Icons.Sparkles className="text-blue-500" size={20} />
                PromptMatch
              </h1>
              <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
                Compare how different personas affect Gemini's output. 
                Enter one user instruction and multiple system prompts.
              </p>
              
              <div className="relative">
                 <label className="block text-xs font-medium text-blue-400 mb-2 uppercase tracking-wider">
                  User Instruction (Prompt)
                </label>
                <textarea
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  placeholder="What should the model do? (e.g., Explain Quantum Computing)"
                  className="w-full h-40 bg-zinc-900 border border-zinc-700 rounded-lg p-4 text-sm text-white placeholder-zinc-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono transition-all"
                />
              </div>
            </div>

            {/* System Prompts List */}
            <div className="md:w-2/3 flex flex-col gap-4">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  System Prompts (Variables)
                </label>
                <span className="text-xs text-zinc-600 font-mono">
                  {systemPrompts.length} / {MAX_SYSTEM_PROMPTS}
                </span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {systemPrompts.map((prompt, index) => (
                  <PromptInputCard
                    key={prompt.id}
                    id={prompt.id}
                    value={prompt.content}
                    index={index}
                    onChange={updateSystemPrompt}
                    onDelete={removeSystemPrompt}
                    canDelete={systemPrompts.length > 1}
                  />
                ))}
                
                {systemPrompts.length < MAX_SYSTEM_PROMPTS && (
                  <button
                    onClick={addSystemPrompt}
                    className="flex items-center justify-center gap-2 h-full min-h-[100px] border border-dashed border-zinc-700 rounded-lg text-zinc-500 hover:text-blue-400 hover:border-blue-500/50 hover:bg-zinc-800/30 transition-all"
                  >
                    <Icons.Plus size={18} />
                    <span className="text-sm font-medium">Add Variant</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex justify-end pt-2">
            <button
              onClick={handleGenerate}
              disabled={!userPrompt.trim() || isGlobalLoading}
              className={`
                flex items-center gap-2 px-8 py-3 rounded-lg font-semibold text-sm transition-all shadow-lg
                ${!userPrompt.trim() || isGlobalLoading 
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-blue-500/20 active:transform active:scale-95'}
              `}
            >
              {isGlobalLoading ? (
                <>
                  <Icons.Sparkles className="animate-spin" size={16} />
                  Processing...
                </>
              ) : (
                <>
                  <Icons.Play size={16} fill="currentColor" />
                  Run Comparison
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Results (Horizontal Scroll) */}
      <div className="flex-1 bg-[#0f0f0f] overflow-x-auto overflow-y-hidden relative">
        <div className="absolute inset-0 p-6 md:p-8 flex gap-6 min-w-max h-full items-start">
          {systemPrompts.map((prompt) => (
            <ResultCard 
              key={prompt.id} 
              systemPrompt={prompt}
              result={results[prompt.id] || { 
                systemPromptId: prompt.id, 
                output: null, 
                timestamp: 0, 
                isLoading: false, 
                error: null 
              }} 
            />
          ))}
          
          {/* Empty State Placeholder if no results yet */}
          {Object.keys(results).length === 0 && !isGlobalLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-700 select-none pointer-events-none">
              <Icons.Sparkles size={48} className="mb-4 opacity-20" />
              <p className="text-lg font-medium">Ready to generate</p>
              <p className="text-sm mt-2 max-w-md text-center opacity-60">
                Enter your user instruction and at least one system prompt variant above, then click "Run Comparison".
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}