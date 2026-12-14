import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../config/env.js';
import { Department } from '../departments/model.js';
import { CHATBOT_SYSTEM_PROMPT } from './prompt.js';
import { runTool, toolSchemas } from './tools.js';

const getClient = () => {
  if (!env.ANTHROPIC_API_KEY || env.ANTHROPIC_API_KEY.startsWith('PASTE_')) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }
  return new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
};

const buildSuggestions = (ctx) => {
  if (ctx.draft) return ['Confirm & Submit', 'Edit details'];
  if (ctx.ticket) return ['Check all my tickets', 'Raise a problem'];
  return ['Check my ticket status', 'Raise a problem'];
};

export const chatWithBot = async ({ userId, message, history = [] }) => {
  try {
    const client = getClient();
    const messages = [
      ...history.slice(-6).filter((m) => ['user', 'assistant'].includes(m.role) && m.content?.trim()).map((m) => ({ role: m.role, content: m.content.trim() })),
      { role: 'user', content: message },
    ];
    const ctx = {};
    let inTok = 0, outTok = 0, finalRes = null;

    for (let round = 0; round < 3; round++) {
      finalRes = await client.messages.create({
        model: env.CHATBOT_MODEL,
        max_tokens: 400,
        system: CHATBOT_SYSTEM_PROMPT,
        tools: toolSchemas,
        messages,
      });
      inTok += finalRes.usage?.input_tokens || 0;
      outTok += finalRes.usage?.output_tokens || 0;
      if (finalRes.stop_reason !== 'tool_use') break;

      const toolUses = finalRes.content.filter((b) => b.type === 'tool_use');
      if (!toolUses.length) break;
      const results = await Promise.all(
        toolUses.map(async (b) => ({
          type: 'tool_result',
          tool_use_id: b.id,
          content: JSON.stringify(await runTool(b.name, b.input, userId, ctx)),
        }))
      );
      messages.push({ role: 'assistant', content: finalRes.content }, { role: 'user', content: results });
    }

    console.log(`[chatbot] model=${env.CHATBOT_MODEL} in=${inTok} out=${outTok}`);
    const reply = (finalRes?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim()
      || 'How can I help you today?';
    return { reply, ...(ctx.ticket ? { ticket: ctx.ticket } : {}), ...(ctx.draft ? { draft: ctx.draft } : {}), suggestions: buildSuggestions(ctx) };
  } catch (err) {
    console.error(`[chatbot] error=${err.message}`);
    return {
      reply: "I'm having trouble right now. You can raise a ticket instead.",
      suggestions: ['Raise a problem'],
    };
  }
};

export const suggestCategory = async ({ title, description }) => {
  try {
    const client = getClient();
    const depts = await Department.find().select('name categories');
    const catalog = depts.map((d) => ({ departmentId: d._id.toString(), name: d.name, categories: d.categories.map((c) => c.name) }));
    const res = await client.messages.create({
      model: env.CHATBOT_MODEL,
      max_tokens: 100,
      system: 'Choose the best departmentId, category, and priority (low|medium|high) strictly from the catalog. Reply with raw JSON only: {"departmentId":"...","category":"...","priority":"..."}',
      messages: [{ role: 'user', content: JSON.stringify({ catalog, title, description }) }],
    });
    console.log(`[chatbot:suggest] model=${env.CHATBOT_MODEL} in=${res.usage?.input_tokens || 0} out=${res.usage?.output_tokens || 0}`);
    const text = (res.content || []).find((b) => b.type === 'text')?.text || '';
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]);
    const dept = depts.find((d) => d._id.toString() === parsed.departmentId);
    const cat = dept?.categories?.find((c) => c.name === parsed.category);
    if (!dept || !cat || !['low', 'medium', 'high'].includes(parsed.priority)) return null;
    return { departmentId: dept._id.toString(), category: cat.name, priority: parsed.priority };
  } catch (err) {
    console.error(`[chatbot:suggest] error=${err.message}`);
    return null;
  }
};
