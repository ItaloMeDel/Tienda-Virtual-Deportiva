import OpenAI from 'openai';
import { CHAT_SYSTEM_PROMPT } from '../prompts/chatSystemPrompt.js';

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY no configurada.');
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

export const generateContextualAnswer = async ({ message, dbContext, policyContext, history }) => {
  const client = getClient();
  const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

  const response = await client.chat.completions.create({
    model,
    temperature: 0.2,
    max_tokens: 450,
    messages: [
      { role: 'system', content: CHAT_SYSTEM_PROMPT },
      {
        role: 'system',
        content: `Contexto DB permitido:\n${JSON.stringify(dbContext).slice(0, 8000)}\nPoliticas:\n${JSON.stringify(policyContext)}`
      },
      ...history.map((item) => ({ role: item.role, content: item.content })),
      { role: 'user', content: message }
    ]
  });

  return {
    answer: response.choices?.[0]?.message?.content?.trim() || '',
    usage: response.usage || {}
  };
};
