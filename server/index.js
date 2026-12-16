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
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

export const SYSTEM_INSTRUCTION =
  'You are SecurePass AI, a concise password safety assistant. Help users with strong passwords, passphrases, 2FA, password managers, and safe account habits. Give clear, practical answers and stay focused on password and account security. Never ask for real passwords; if a user shares one, advise them not to paste real passwords in chat and suggest using the local Password Checker instead.';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 10;
const MAX_HISTORY_TEXT_LENGTH = 2000;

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

function mapGeminiError(err) {
  const statusCode = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
  const message =
    statusCode === 401 || statusCode === 403
      ? 'Gemini API authentication failed. Please verify the server GEMINI_API_KEY.'
      : statusCode === 429
        ? 'Rate limit reached for the AI service. Please wait a moment and try again.'
        : 'Unable to process your request right now. Please try again shortly.';
  return { statusCode, message };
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
          'Gemini API key is not configured on the server. Set GEMINI_API_KEY in server/.env or hosting environment.',
      });
    }

    const sanitizedHistory = sanitizeHistory(history);
    const contents = [
      ...sanitizedHistory,
      { role: 'user', parts: [{ text: trimmedMessage }] },
    ];

    const controller = new AbortController();
    let aborted = false;

    res.on('close', () => {
      if (!res.writableFinished) {
        aborted = true;
        controller.abort();
      }
    });

    const startTime = performance.now();
    let ttftMs = null;
    let streamStarted = false;

    try {
      const stream = await ai.models.generateContentStream({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.6,
          maxOutputTokens: 700,
          abortSignal: controller.signal,
        },
      });

      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      res.flushHeaders?.();
      streamStarted = true;

      let hasText = false;

      for await (const chunk of stream) {
        if (aborted || res.writableEnded) {
          break;
        }
        const text = chunk?.text;
        if (text) {
          if (ttftMs === null) {
            ttftMs = Math.round(performance.now() - startTime);
          }
          hasText = true;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      if (!aborted && !res.writableEnded) {
        if (!hasText) {
          res.write(
            `data: ${JSON.stringify({
              error:
                'The AI assistant returned an empty response. Please try rephrasing your question.',
            })}\n\n`
          );
        } else {
          res.write(`data: ${JSON.stringify({ done: true, model: GEMINI_MODEL })}\n\n`);
        }
      }
    } catch (err) {
      if (aborted || err?.name === 'AbortError') {
        return;
      }
      console.error('Gemini API error:', err?.message || err);
      const { statusCode, message: clientMessage } = mapGeminiError(err);

      if (!streamStarted && !res.headersSent) {
        return res.status(statusCode).json({ error: clientMessage });
      }
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: clientMessage })}\n\n`);
      }
    } finally {
      const totalMs = Math.round(performance.now() - startTime);
      console.log(
        `[chat] model=${GEMINI_MODEL} history=${sanitizedHistory.length} ttft=${ttftMs ?? 'n/a'}ms total=${totalMs}ms aborted=${aborted}`
      );
      if (streamStarted && !res.writableEnded) {
        res.end();
      }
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
