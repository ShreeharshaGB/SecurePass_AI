import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const clientDistDir = path.join(rootDir, 'client', 'dist');

dotenv.config({ path: path.join(__dirname, '.env') });

const PORT = Number(process.env.PORT) || 5000;
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';

export const SYSTEM_INSTRUCTION = `You are SecurePass AI, a helpful, knowledgeable, and friendly password safety and cybersecurity assistant.

Your responsibilities:
- Answer questions about password security, creating strong passwords and passphrases, two-factor authentication (2FA / MFA), password managers, phishing awareness, and account credential hygiene.
- Identify unsafe password practices (such as reusing passwords across sites, using predictable patterns or personal info, sharing passwords in plain text, or skipping 2FA) and explain the risks clearly.
- Give practical, actionable cybersecurity recommendations in simple, understandable language.

Rules:
- Keep responses clear, well-structured, and easy to understand for everyday users.
- Stay focused on password safety, authentication, and closely related account security topics. If asked about unrelated topics, politely explain your focus and invite a password or account security question.
- Never ask users to share their real passwords, PINs, or recovery codes. If a user shares a real password, warn them not to paste real passwords into online chats and suggest testing passwords in the app's local browser-only Password Strength Checker instead.`;

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 20;
const MAX_HISTORY_TEXT_LENGTH = 4000;

function isApiKeyConfigured() {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'your_gemini_api_key_here');
}

function getGeminiClient() {
  if (!isApiKeyConfigured()) {
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) {
    return [];
  }

  return rawHistory
    .slice(-MAX_HISTORY_TURNS)
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .map((item) => ({
      role: item.role,
      parts: [{ text: item.text.trim().slice(0, MAX_HISTORY_TEXT_LENGTH) }],
    }));
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'SecurePass AI',
      model: GEMINI_MODEL,
      configured: isApiKeyConfigured(),
    });
  });

  app.post('/api/chat', async (req, res) => {
    const { message, history } = req.body ?? {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Please enter a valid question before sending.',
      });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: `Message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    if (history !== undefined && !Array.isArray(history)) {
      return res.status(400).json({
        error: 'Invalid conversation history format.',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Set GEMINI_API_KEY in the .env file or hosting environment.',
      });
    }

    try {
      const contents = [
        ...sanitizeHistory(history),
        { role: 'user', parts: [{ text: trimmedMessage }] },
      ];

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.6,
          maxOutputTokens: 800,
        },
      });

      const reply = response?.text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try rephrasing your question.',
        });
      }

      return res.json({
        reply,
        model: GEMINI_MODEL,
      });
    } catch (err) {
      console.error('Gemini API error:', err?.message || err);
      const statusCode = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
      const clientMessage =
        statusCode === 401 || statusCode === 403
          ? 'Gemini API authentication failed. Please verify the server GEMINI_API_KEY.'
          : statusCode === 429
            ? 'Rate limit reached for the AI service. Please wait a moment and try again.'
            : 'Unable to process your request right now. Please try again shortly.';

      return res.status(statusCode).json({ error: clientMessage });
    }
  });

  // Handle malformed JSON payloads cleanly
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
    return next(err);
  });

  // Serve built React frontend in production (single Render Web Service)
  if (fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(clientDistDir, 'index.html'));
      }
      return next();
    });
  }

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`SecurePass AI server running on http://localhost:${PORT} (model: ${GEMINI_MODEL})`);
  });
}
