import { useEffect, useState } from 'react';
import { sendChatMessageApi, submitDraftTicketApi } from './chatApi';

const KEY = 'unidesk_chat_messages';
const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hi! Ask me about university FAQs, check your tickets, or describe a problem to draft one.',
  suggestions: ['Check my ticket status', 'Fee last date', 'Raise a problem', 'Office timings'],
};

const loadStored = () => {
  try {
    const raw = sessionStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.length ? parsed : [WELCOME];
  } catch {
    return [WELCOME];
  }
};

export const useChat = () => {
  const [messages, setMessages] = useState(loadStored);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(messages)); } catch {}
  }, [messages]);

  const requestReply = async (text, baseMessages) => {
    setLoading(true);
    const history = baseMessages
      .filter((m) => !m.error && m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));
    try {
      const res = await sendChatMessageApi({ message: text, history });
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-a`, role: 'assistant', content: res.reply, ticket: res.ticket, draft: res.draft, suggestions: res.suggestions },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-e`, role: 'assistant', content: err.message || 'Something went wrong.', error: true, retryText: text },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const send = (text) => {
    const clean = text.trim();
    if (!clean || loading) return;
    const next = [...messages, { id: `${Date.now()}-u`, role: 'user', content: clean }];
    setMessages(next);
    requestReply(clean, messages);
  };

  const retry = (errId, text) => {
    const cleaned = messages.filter((m) => m.id !== errId);
    setMessages(cleaned);
    requestReply(text, cleaned.slice(0, -1));
  };

  const confirmDraft = async (msgId, draft) => {
    const ticket = await submitDraftTicketApi(draft);
    setMessages((prev) => [
      ...prev.map((m) => (m.id === msgId ? { ...m, submittedTicket: ticket } : m)),
      { id: `${Date.now()}-t`, role: 'assistant', content: `Ticket ${ticket.ticketNo} submitted!`, ticket },
    ]);
    return ticket;
  };

  const clear = () => setMessages([WELCOME]);

  return { messages, loading, send, retry, confirmDraft, clear };
};
