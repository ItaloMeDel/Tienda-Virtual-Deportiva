import OpenAI from 'openai';
import { AI_VALIDATION_PROMPT } from '../prompts/chatSystemPrompt.js';

const fallbackAnswer = 'Lo siento, solo puedo ayudarte con informacion de la tienda deportiva.';

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY no configurada.');
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

export const validateAiAnswer = async ({ answer, message, dbContext }) => {
  const client = getClient();
  const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

  const response = await client.chat.completions.create({
    model,
    temperature: 0,
    max_tokens: 300,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: AI_VALIDATION_PROMPT },
      {
        role: 'user',
        content: JSON.stringify({
          pregunta: message,
          respuesta: answer,
          contextoDisponible: dbContext
        }).slice(0, 9000)
      }
    ]
  });

  try {
    const parsed = JSON.parse(response.choices?.[0]?.message?.content || '{}');
    return {
      approved: Boolean(parsed.approved),
      safeAnswer: parsed.approved ? String(parsed.safeAnswer || answer).trim() : fallbackAnswer,
      reason: parsed.reason || 'validated',
      usage: response.usage || {}
    };
  } catch (error) {
    return {
      approved: false,
      safeAnswer: fallbackAnswer,
      reason: 'validation_parse_error',
      usage: response.usage || {}
    };
  }
};
