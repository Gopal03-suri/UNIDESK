import { Department } from '../departments/model.js';
import { Faq } from '../faqs/model.js';
import { Ticket } from '../tickets/model.js';

const esc = (s) => String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const toolSchemas = [
  {
    name: 'searchFaqs',
    description: 'Search university FAQs using keywords to answer student questions.',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Search keywords' } },
      required: ['query'],
    },
  },
  {
    name: 'getMyTickets',
    description: 'Get the last 5 support tickets belonging to the signed-in student.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'trackTicket',
    description: 'Look up status of a specific ticket number belonging to the signed-in student.',
    input_schema: {
      type: 'object',
      properties: { ticketNo: { type: 'string', description: 'Ticket number like UD-2026-00001' } },
      required: ['ticketNo'],
    },
  },
  {
    name: 'draftTicket',
    description: 'Validate and prepare a ticket draft for the student to confirm. Does not save.',
    input_schema: {
      type: 'object',
      properties: {
        department: { type: 'string' },
        category: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        priority: { type: 'string', enum: ['low', 'medium', 'high'] },
      },
      required: ['department', 'category', 'title', 'description', 'priority'],
    },
  },
];

export const runTool = async (name, input, userId, ctx) => {
  if (name === 'searchFaqs') {
    const q = String(input?.query || '').trim();
    if (!q) return [];
    const faqs = await Faq.find({ $text: { $search: q } }, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .limit(3)
      .select('question answer -_id');
    return faqs;
  }
  if (name === 'getMyTickets') {
    const list = await Ticket.find({ studentId: userId })
      .sort('-createdAt')
      .limit(5)
      .populate('assignedTo', 'name')
      .select('ticketNo title status dueAt assignedTo');
    return list.map((t) => ({
      ticketNo: t.ticketNo,
      title: t.title,
      status: t.status,
      dueAt: t.dueAt,
      assignedTo: t.assignedTo?.name || 'Unassigned',
    }));
  }
  if (name === 'trackTicket') {
    const t = await Ticket.findOne({
      ticketNo: new RegExp(`^${esc(String(input?.ticketNo || '').trim())}$`, 'i'),
      studentId: userId,
    }).populate('assignedTo', 'name');
    if (!t) return 'not found';
    const info = { _id: t._id, ticketNo: t.ticketNo, title: t.title, status: t.status, dueAt: t.dueAt, assignedTo: t.assignedTo?.name || 'Unassigned' };
    ctx.ticket = info;
    return info;
  }
  if (name === 'draftTicket') {
    const depts = await Department.find().select('name categories');
    const dName = String(input?.department || '').trim().toLowerCase();
    const cName = String(input?.category || '').trim().toLowerCase();
    const dept = depts.find((d) => d.name.toLowerCase() === dName || d._id.toString() === dName);
    const cat = dept?.categories?.find((c) => c.name.toLowerCase() === cName);
    if (!dept || !cat) {
      return { error: 'Invalid department or category', departments: depts.map((d) => ({ name: d.name, categories: d.categories.map((c) => c.name) })) };
    }
    const draft = {
      departmentId: dept._id.toString(),
      departmentName: dept.name,
      category: cat.name,
      title: String(input?.title || '').trim().slice(0, 160),
      description: String(input?.description || '').trim().slice(0, 2000),
      priority: ['low', 'medium', 'high'].includes(input?.priority) ? input.priority : 'medium',
    };
    ctx.draft = draft;
    return draft;
  }
  return { error: 'Unknown tool' };
};
