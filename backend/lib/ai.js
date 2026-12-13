import { GoogleGenAI } from '@google/genai';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

let gemini = null;
const getGemini = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!gemini) gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return gemini;
};

// Pull the first JSON object/array out of a model reply (handles ```json fences etc.)
const extractJSON = (raw) => {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
};

const askGemini = async (system, prompt) => {
  const client = getGemini();
  if (!client) return null;
  const response = await client.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction: system,
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });
  return extractJSON(response.text);
};

const askPollinations = async (system, prompt) => {
  const response = await fetch('https://text.pollinations.ai/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      seed: Math.floor(Math.random() * 100000),
    }),
  });
  if (!response.ok) {
    // Free tier is limited to ~1 reply every 45s per IP (returns 402/429)
    throw new Error(`Pollinations HTTP ${response.status}`);
  }
  return extractJSON(await response.text());
};

/**
 * Ask the AI for a JSON reply. Tries Gemini first (if GEMINI_API_KEY is set),
 * then falls back to the free Pollinations endpoint. Returns null if both fail.
 */
export const askJSON = async (system, prompt) => {
  try {
    const result = await askGemini(system, prompt);
    if (result) return result;
  } catch (err) {
    console.error('Gemini error:', err.message);
  }

  try {
    return await askPollinations(system, prompt);
  } catch (err) {
    console.error('Pollinations error:', err.message);
    return null;
  }
};
