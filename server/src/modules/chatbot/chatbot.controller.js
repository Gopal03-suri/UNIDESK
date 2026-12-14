import { z } from 'zod';
import { chatWithBot, suggestCategory } from './chatbot.service.js';

const messageSchema = z.object({
  message: z.string().trim().min(1, 'Message is required').max(500, 'Message max 500 characters'),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .max(12)
    .optional()
    .default([]),
});

const suggestSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional().default(''),
});

export const sendMessage = async (req, res, next) => {
  try {
    const { message, history } = messageSchema.parse(req.body);
    const result = await chatWithBot({ userId: req.user._id, message, history: history.slice(-6) });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getCategorySuggestion = async (req, res, next) => {
  try {
    const data = suggestSchema.parse(req.body);
    const suggestion = await suggestCategory(data);
    res.json({ suggestion });
  } catch (err) {
    next(err);
  }
};
