import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Trash2, X } from 'lucide-react';
import { ChatMessage, TypingDots } from './ChatMessage';
import { useChat } from './useChat';

export const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const [input, setInput] = useState('');
  const { messages, loading, send, retry, confirmDraft, clear } = useChat();
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) {
      setUnread(false);
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages, loading]);

  const toggle = () => {
    setOpen((o) => !o);
    setUnread(false);
  };

  const handleSend = (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;
    send(input);
    setInput('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-20 sm:right-6 z-50 flex flex-col sm:w-[380px] sm:h-[560px] sm:rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between bg-[#4F46E5] px-4 py-3 text-white shrink-0">
            <span className="text-sm font-semibold">UniDesk Assistant</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={clear} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] hover:bg-white/15 cursor-pointer">
                <Trash2 className="h-3.5 w-3.5" /> Clear chat
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-lg p-1 hover:bg-white/15 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((m) => (
              <ChatMessage key={m.id} msg={m} onSuggestion={send} onRetry={retry} onConfirmDraft={confirmDraft} onClose={() => setOpen(false)} />
            ))}
            {loading && <TypingDots />}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="flex items-end gap-2 border-t border-[var(--border)] p-2.5 bg-[var(--surface)] shrink-0">
            <textarea
              rows={1}
              maxLength={500}
              disabled={loading}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask anything... (Enter to send)"
              className="flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="rounded-xl bg-[#4F46E5] p-2.5 text-white hover:bg-[#4338CA] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label="Toggle help chat"
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#4F46E5] text-white shadow-lg hover:bg-[#4338CA] transition cursor-pointer"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        {unread && !open && <span className="absolute top-0.5 right-0.5 h-3 w-3 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />}
      </button>
    </>
  );
};
