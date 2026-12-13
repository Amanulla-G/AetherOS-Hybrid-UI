import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ExternalLink, Send } from 'lucide-react';
import { MaterialPalette, MessageThread } from '../../types/os';

interface MessagesAppProps {
  isDark: boolean;
  palette: MaterialPalette;
  threads: MessageThread[];
  onSendMessage: (threadId: string, text: string) => void;
}

export const MessagesApp: React.FC<MessagesAppProps> = ({
  isDark,
  palette,
  threads,
  onSendMessage,
}) => {
  const tokens = isDark ? palette.dark : palette.light;
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  if (activeThread) {
    return (
      <div
        className="h-full flex flex-col px-4 pt-2 pb-4"
        style={{ color: tokens.onSurface }}
      >
        {/* Chat Header */}
        <div
          className="flex items-center gap-3 pb-3 border-b"
          style={{ borderColor: tokens.outline }}
        >
          <button
            type="button"
            onClick={() => setActiveThreadId(null)}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="Back to messages"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ backgroundColor: tokens.primaryContainer, color: tokens.onPrimaryContainer }}
          >
            {activeThread.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-tight truncate">{activeThread.contactName}</p>
            <p className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
              {activeThread.role}
            </p>
          </div>
          <a
            href={draft.trim() ? `sms:?body=${encodeURIComponent(draft.trim())}` : 'sms:'}
            className="px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-transform active:scale-95"
            style={{
              backgroundColor: tokens.surfaceContainer,
              borderColor: tokens.outline,
              color: tokens.onSurface,
            }}
            title="Open in device Messages app"
          >
            <ExternalLink className="w-3 h-3" />
            SMS
          </a>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-4 flex flex-col gap-2.5">
          {activeThread.messages.map((m) => {
            const isMe = m.sender === 'me';
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`max-w-[82%] px-3.5 py-2.5 rounded-[20px] text-xs leading-relaxed ${
                  isMe ? 'self-end rounded-br-md' : 'self-start rounded-bl-md'
                }`}
                style={{
                  backgroundColor: isMe ? tokens.primary : tokens.surfaceContainer,
                  color: isMe ? tokens.onPrimary : tokens.onSurface,
                }}
              >
                <p>{m.text}</p>
                <p className="text-[10px] opacity-65 mt-1 text-right font-mono">{m.time}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Input Composer */}
        <form onSubmit={handleSend} className="flex items-center gap-2 pt-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 px-4 py-2.5 rounded-full text-xs border focus:outline-none"
            style={{
              backgroundColor: tokens.surfaceContainer,
              borderColor: tokens.outline,
              color: tokens.onSurface,
            }}
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-90"
            style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      className="h-full overflow-y-auto no-scrollbar px-4 pt-2 pb-8 flex flex-col gap-3"
      style={{ color: tokens.onSurface }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Messages</h1>
          <p className="text-xs mt-0.5" style={{ color: tokens.onSurfaceVariant }}>
            {threads.length} active conversations
          </p>
        </div>
        <a
          href="sms:"
          className="px-3 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 shrink-0 transition-transform active:scale-95"
          style={{
            backgroundColor: tokens.surfaceContainer,
            borderColor: tokens.outline,
            color: tokens.onSurface,
          }}
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Device SMS
        </a>
      </div>

      <div className="flex flex-col gap-2">
        {threads.map((thread) => {
          const lastMsg = thread.messages[thread.messages.length - 1];
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => setActiveThreadId(thread.id)}
              className="flex items-center gap-3 p-3.5 rounded-[24px] border text-left transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: tokens.surfaceContainer,
                borderColor: tokens.outline,
              }}
            >
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                style={{
                  backgroundColor: tokens.primaryContainer,
                  color: tokens.onPrimaryContainer,
                }}
              >
                {thread.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold truncate">{thread.contactName}</p>
                  <span
                    className="text-[11px] font-mono shrink-0"
                    style={{ color: tokens.onSurfaceVariant }}
                  >
                    {thread.lastActive}
                  </span>
                </div>
                <p
                  className="text-xs truncate mt-0.5"
                  style={{ color: tokens.onSurfaceVariant }}
                >
                  {lastMsg?.text}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
