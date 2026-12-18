import React, { useState } from 'react';
import { X, Sparkles, Send, Bot, RefreshCw } from 'lucide-react';
import { WellnessState } from '../types';

interface AIWellnessAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  state: WellnessState;
  streakDays: number;
}

export const AIWellnessAssistantDrawer: React.FC<AIWellnessAssistantDrawerProps> = ({
  open,
  onClose,
  state,
  streakDays,
}) => {
  const [advice, setAdvice] = useState<string>(
    'Hello! I am your TGPU Wellness AI Coach. Click below to generate your personalized daily coaching insights based on your recent activity.'
  );
  const [loading, setLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  const fetchAdvice = async (promptOverride?: string) => {
    setLoading(true);
    try {
      const summary = {
        streakDays,
        todayDate: state.todayDate,
        moveLogsCount: state.moveLogs.length,
        restLogsCount: state.restLogs.length,
        hydrationTotalMl: state.waterMl,
        focusMinutesTotal: state.focusSessions.reduce((sum: number, f: { minutes: number }) => sum + f.minutes, 0),
        activeHabitPacks: state.activeHabitPackId ?? 'None',
      };

      const res = await fetch('/api/ai/wellness-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptOverride || customPrompt,
          wellnessSummary: summary,
        }),
      });
      const data = await res.json();
      if (data.advice) {
        setAdvice(data.advice);
      } else if (data.error) {
        setAdvice(`AI Coach note: ${data.error}`);
      }
    } catch (err) {
      setAdvice('Unable to reach AI coach right now. Keep up your wonderful daily routines!');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#F6F8F5] shadow-2xl dark:bg-[#0E1713] dark:text-[#F2F6F3]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/8 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#059669] text-white shadow-xs dark:bg-[#D9F56C] dark:text-[#101410]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#101410] dark:text-[#F2F6F3]">
                AI Wellness Assistant
              </h2>
              <p className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
                Personalized coaching & daily habit insights
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-[#65736A] hover:bg-black/5 dark:text-[#A9B8AF] dark:hover:bg-white/10"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-2xl border border-[#059669]/25 bg-white p-4 shadow-xs dark:border-[#D9F56C]/25 dark:bg-[#15241C]">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-[#059669] dark:text-[#D9F56C]">
              <Sparkles className="h-4 w-4" />
              <span>Coach Insight & Recommendations</span>
            </div>
            <div className="prose prose-sm text-sm text-[#101410] dark:text-[#F2F6F3] whitespace-pre-wrap leading-relaxed">
              {advice}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
              Quick Coaching Topics
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => fetchAdvice('Give me advice on improving my rest and sleep hygiene.')}
                className="rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-[#101410] hover:border-[#059669] dark:border-white/10 dark:bg-[#15241C] dark:text-[#F2F6F3]"
              >
                💤 Rest & Sleep Tips
              </button>
              <button
                onClick={() => fetchAdvice('Suggest gentle movement routines for my current streak.')}
                className="rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-[#101410] hover:border-[#059669] dark:border-white/10 dark:bg-[#15241C] dark:text-[#F2F6F3]"
              >
                🏃‍♂️ Movement Guidance
              </button>
              <button
                onClick={() => fetchAdvice('How can I optimize my daily focus blocks and hydration?')}
                className="rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-[#101410] hover:border-[#059669] dark:border-white/10 dark:bg-[#15241C] dark:text-[#F2F6F3]"
              >
                💧 Focus & Hydration
              </button>
            </div>
          </div>
        </div>

        {/* Footer Prompt Bar */}
        <div className="border-t border-black/8 p-4 dark:border-white/15 bg-white dark:bg-[#121D17]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customPrompt.trim()) {
                fetchAdvice();
                setCustomPrompt('');
              }
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Ask your AI coach anything..."
              className="flex-1 rounded-xl border border-black/15 bg-[#FAFAF6] px-3.5 py-2.5 text-xs text-[#101410] outline-none focus:border-[#059669] dark:border-white/15 dark:bg-[#192A21] dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !customPrompt.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#059669] text-white transition-opacity disabled:opacity-50 dark:bg-[#D9F56C] dark:text-[#101410]"
              aria-label="Send prompt"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#65736A] dark:text-[#A9B8AF]">
            <span>Powered by Gemini 4</span>
            <button
              onClick={() => fetchAdvice()}
              disabled={loading}
              className="font-semibold text-[#059669] hover:underline dark:text-[#D9F56C]"
            >
              {loading ? 'Analyzing...' : 'Refresh Insights'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
