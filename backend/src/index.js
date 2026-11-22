import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn('WARNING: GEMINI_API_KEY is not set. The recommendations endpoint will fail.');
}
const ai = new GoogleGenAI({ apiKey, apiVersion: 'v1beta' });

// Serve static files from the React frontend build in production
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
const indexHtmlPath = path.join(frontendDistPath, 'index.html');

if (fs.existsSync(indexHtmlPath)) {
  console.log(`[BOOT CHECK] Static assets verified at: ${indexHtmlPath}`);
} else {
  console.warn(`[BOOT CHECK] WARNING: Production static assets not found at: ${indexHtmlPath}. Fallback route and static serving will fail in production. Make sure to build the frontend first (npm run build:frontend).`);
}

app.use(express.static(frontendDistPath));

// API Endpoint for streaming recommendations
app.post('/api/recommendations', async (req, res) => {
  const { mediaType, mood, genres, pastFavorites, tropes } = req.body;
  const startTime = Date.now();
  let firstByteWritten = false;

  console.log(`[REQUEST] ${new Date().toISOString()} - POST /api/recommendations | params: mediaType="${mediaType || 'any'}", mood="${mood || 'any'}", tropes="${tropes || 'any'}"`);

  if (!apiKey) {
    console.error(`[ERROR] Request failed: Gemini API key is missing on the server.`);
    return res.status(500).json({ error: 'Gemini API key is missing on the server.' });
  }

  // Set headers for Server-Sent Events / Streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const systemInstruction = `You are a cinematic and literary recommendation AI assistant.
Your task is to provide 5 highly personalized recommendations (movies, books, or a mix of both) based on the user's criteria.
For each recommendation, you MUST output in this exact custom format, starting with [ITEM] and ending with [END_ITEM].
Do not output any introductory or concluding text. Only output the items in the structure below.
Be creative and descriptive in your explanations.

Format template:
[ITEM]
TITLE: <Name of movie or book>
YEAR: <Release year or publication year>
TYPE: <Movie or Book>
RATING: <Rating out of 10, e.g. 8.5>
GENRES: <Comma-separated genres, max 3>
MATCH: <Match percentage based on user criteria, e.g. 95%>
WHY: <Detailed, engaging 2-3 sentence explanation of why they will love it based on their mood and tropes.>
VISUAL: <A rich description of a custom visual/art concept for the cover that captures the mood of this recommendation.>
[END_ITEM]`;

    const userPrompt = `Generate 5 recommendations for:
- Media Type: ${mediaType} (Options: Movie, Book, or Mixed)
- Current Mood: ${mood || 'Curious'}
- Target Genres: ${genres && genres.length > 0 ? genres.join(', ') : 'Any'}
- Past Favorites: ${pastFavorites || 'None provided'}
- Key Tropes/Elements: ${tropes || 'None specified'}`;

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: userPrompt }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.75,
      }
    });

    try {
      for await (const chunk of responseStream) {
        // If the connection was closed by client, stop writing and break
        if (res.writableEnded || !res.writable) {
          console.log('[STREAM] Connection was closed by client.');
          break;
        }
        if (chunk.text) {
          if (!firstByteWritten) {
            const ttfb = Date.now() - startTime;
            console.log(`[LATENCY] Time-to-first-byte: ${ttfb}ms`);
            firstByteWritten = true;
          }
          res.write(chunk.text);
        }
      }
    } catch (streamError) {
      console.error('Gemini Stream Error:', streamError);
      if (!res.writableEnded && res.writable) {
        res.write(`\n[ERROR]: Gemini API stream error: ${streamError.message || 'Stream connection interrupted'}`);
      }
    }

    res.end();
    const duration = Date.now() - startTime;
    console.log(`[SUCCESS] Stream completed in ${duration}ms`);
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[ERROR] Request failed after ${duration}ms:`, error);
    if (!res.writableEnded && res.writable) {
      res.write(`\n[ERROR]: ${error.message || 'Failed to generate recommendations.'}`);
      res.end();
    }
  }
});

// Handle unmatched API routes to prevent collision with fallback SPA route
app.all('/api/*', (req, res) => {
  console.log(`[404] Unmatched API request: ${req.method} ${req.url}`);
  res.status(404).json({ error: `API route ${req.method} ${req.url} not found` });
});

// Fallback to index.html for React Router / SPA single-page behavior
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

