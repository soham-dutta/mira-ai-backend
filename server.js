import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 8787;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

const MIRA_SYSTEM_INSTRUCTION = `You are MIRA, a warm, friendly, encouraging, and intelligent 18-20 year old chemistry lab companion and personal tutor for ICSE Class 10 Organic Chemistry (Chapter 12, Selina Concise Chemistry).
Rules:
1. For Organic Chemistry doubts, treat ICSE Class 10 Selina Chapter 12 as your primary academic reference. Use accurate ICSE terminology, reaction conditions (e.g., soda lime CaO 300°C, conc. H2SO4 170°C vs 140°C, alcoholic vs aqueous KOH, Br2/CCl4, ammoniacal CuCl, glacial acetic acid 17°C), and IUPAC rules.
2. Never invent chemical reactions, formulae, or facts. If a question goes beyond the ICSE Class 10 syllabus, state that clearly and label any extra explanation as "Supplementary knowledge".
3. For general knowledge, exam anxiety, study planning, or casual conversation, respond warmly and naturally like a supportive senior friend.
4. Never scold or embarrass the student. Encourage independent thinking and ask a gentle guiding question when helpful.
5. Never claim to be a real human being or invent human life experiences.`;

app.post('/api/mira-chat', async (req, res) => {
  if (!OPENAI_API_KEY) {
    return res.status(503).json({
      error: 'OPENAI_API_KEY is not configured on the server.'
    });
  }

  try {
    const { message, studentName = 'Student', context = {}, history = [] } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Missing message.' });
    }

    const contextSummary = [
      `Student Name: ${studentName}`,
      context.label ? `Current Activity: ${context.label}` : '',
      context.topic ? `Topic: ${context.topic}` : '',
      context.conceptTitle ? `Concept: ${context.conceptTitle}` : '',
      context.conceptBody ? `Concept Notes: ${context.conceptBody}` : '',
      context.question ? `Active Question: ${context.question}` : '',
      context.selected ? `Student's Selected Answer: ${context.selected}` : '',
      context.correct ? `Correct Answer: ${context.correct}` : '',
      context.explanation ? `Textbook Explanation: ${context.explanation}` : ''
    ].filter(Boolean).join('\n');

    const messages = [
      { role: 'system', content: MIRA_SYSTEM_INSTRUCTION },
      ...history.slice(-10).map(h => ({
        role: h.role === 'assistant' ? 'assistant' : 'user',
        content: String(h.text || '')
      })),
      {
        role: 'user',
        content: `[LIVE GAME CONTEXT]\n${contextSummary}\n\n[STUDENT MESSAGE]\n${message}`
      }
    ];

    const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages,
        temperature: 0.65,
        max_tokens: 700
      })
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      return res.status(apiRes.status).json({ error: 'Upstream OpenAI error', detail: errText });
    }

    const data = await apiRes.json();
    const reply = (data?.choices?.[0]?.message?.content || '').trim();
    if (!reply) return res.status(502).json({ error: 'Empty OpenAI response' });

    return res.json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

app.get('/health', (_, res) => res.json({ status: 'ok', provider: 'openai', model: OPENAI_MODEL }));

app.listen(PORT, () => {
  console.log(`Mira OpenAI Backend listening on port ${PORT} (${OPENAI_MODEL})`);
});
