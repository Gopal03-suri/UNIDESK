import { api } from '../../lib/axios';
import { createTicketApi } from '../tickets/ticketsApi';

export const sendChatMessageApi = (payload) =>
  api.post('/chatbot/message', payload).then((r) => r.data);

export const suggestCategoryApi = (payload) =>
  api.post('/chatbot/suggest-category', payload).then((r) => r.data);

export const submitDraftTicketApi = (draft) => {
  const fd = new FormData();
  fd.append('departmentId', draft.departmentId);
  fd.append('category', draft.category);
  fd.append('title', draft.title);
  fd.append('description', draft.description);
  fd.append('priority', draft.priority || 'medium');
  return createTicketApi(fd);
};
