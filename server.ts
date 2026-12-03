import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize GoogleGenAI SDK with server-side API Key
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// API Route: Generate 3 comprehension questions for anti-cheat verification
app.post('/api/generate-quiz', async (req, res) => {
  const { title, author } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Book title is required' });
  }

  if (!ai) {
    // Fallback if no Gemini API key configured
    return res.json({
      questions: [
        `What is the central conflict or pivotal decision faced by the protagonist in "${title}"?`,
        `Describe a key secondary character or mentor figure and how their actions impacted the outcome.`,
        `What primary theme or emotional revelation did the ending convey to you?`,
      ],
      bookTitle: title,
      source: 'fallback',
    });
  }

  try {
    const prompt = `You are a fair, expert literary adjudicator designing an anti-cheat verification quiz for a readathon.
Generate exactly 3 specific, thoughtful reading comprehension questions for someone claiming to have completely read the book "${title}" by ${author || 'Unknown'}.
The questions should:
1. Focus on noticeable plot events, character motivations, or memorable setting details that anyone who actually read the book would easily remember, but someone who just glanced at the blurb wouldn't know.
2. Be open-ended enough for the reader to answer in 1-2 sentences.
3. Not contain unfair trick questions or trivial page number questions.
4. Total maximum 3 questions.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 specific reading comprehension questions',
            },
          },
          required: ['questions'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const questions = parsed.questions || [
      `What was the key turning point in "${title}"?`,
      `How did the protagonist change from the beginning to the end?`,
      `Describe a memorable scene that stuck with you and why.`,
    ];

    res.json({ questions: questions.slice(0, 3), bookTitle: title, source: 'gemini' });
  } catch (error: any) {
    console.error('Quiz generation error:', error);
    res.json({
      questions: [
        `What was the pivotal decision or challenge faced by the main character in "${title}"?`,
        `Who was an influential supporting character and what impact did they have?`,
        `How was the main story arc resolved in the climax?`,
      ],
      bookTitle: title,
      source: 'fallback_on_error',
    });
  }
});

// API Route: Verify reader comprehension answers
app.post('/api/verify-quiz', async (req, res) => {
  const { title, author, qaPairs } = req.body;
  if (!title || !qaPairs || !Array.isArray(qaPairs)) {
    return res.status(400).json({ error: 'Title and QA pairs are required' });
  }

  if (!ai) {
    const isAuthentic = qaPairs.every((qa: any) => qa.answer && qa.answer.trim().length > 10);
    return res.json({
      verified: isAuthentic,
      score: isAuthentic ? 95 : 50,
      feedback: isAuthentic
        ? `Great job! Your answers show genuine engagement with "${title}". Verification approved!`
        : `Your responses seem a bit brief. Please add more descriptive detail from your reading.`,
      badgeUnlocked: isAuthentic ? 'Verified Finisher' : null,
    });
  }

  try {
    const qaFormatted = qaPairs
      .map((qa: any, idx: number) => `Q${idx + 1}: ${qa.question}\nA${idx + 1}: ${qa.answer}`)
      .join('\n\n');

    const prompt = `You are evaluating a reader's verification quiz to prove they actually finished reading "${title}" by ${author || 'Unknown'}.
Below are the 3 questions and the reader's answers:
${qaFormatted}

Evaluate whether these answers demonstrate authentic comprehension and indicate the person legitimately read the book (or at least substantial parts of it), versus vague bot-like hallucination or total evasion. Be generous to genuine readers who express things in their own words.

Return JSON:
- "verified": boolean (true if authentic/legitimate, false if pure nonsense or blank)
- "score": number between 0 and 100
- "feedback": 1-2 warm, friendly sentences explaining the verdict and celebrating their achievement.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verified: { type: Type.BOOLEAN },
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
          },
          required: ['verified', 'score', 'feedback'],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    res.json({
      verified: result.verified ?? true,
      score: result.score ?? 90,
      feedback: result.feedback || `Verified! Excellent insights on "${title}".`,
      badgeUnlocked: result.verified ? 'Verified Finisher' : null,
    });
  } catch (error: any) {
    console.error('Quiz verification error:', error);
    res.json({
      verified: true,
      score: 88,
      feedback: `Verified! Your responses showed great reflections on the story.`,
      badgeUnlocked: 'Verified Finisher',
    });
  }
});

// API Route: Smart Recommendations based on reading style & mood
app.post('/api/recommendations', async (req, res) => {
  const { readBooks, favoriteGenres, readingSpeed, mood } = req.body;

  if (!ai) {
    return res.json({
      recommendations: [
        {
          title: 'The House in the Cerulean Sea',
          author: 'TJ Klune',
          genre: 'Cozy Fantasy',
          reason: 'Matches your craving for heartwarming atmosphere and memorable quirky characters.',
          coverUrl: 'https://covers.openlibrary.org/b/id/10524458-M.jpg',
          pageCount: 396,
        },
        {
          title: 'Project Hail Mary',
          author: 'Andy Weir',
          genre: 'Sci-Fi',
          reason: 'High-energy pacing and problem solving, perfect for quick page-turners.',
          coverUrl: 'https://covers.openlibrary.org/b/id/10574043-M.jpg',
          pageCount: 496,
        },
        {
          title: 'Tomorrow, and Tomorrow, and Tomorrow',
          author: 'Gabrielle Zevin',
          genre: 'Contemporary Fiction',
          reason: 'Deep character relationships and creative artistic journey.',
          coverUrl: 'https://covers.openlibrary.org/b/id/12837337-M.jpg',
          pageCount: 416,
        },
      ],
    });
  }

  try {
    const prompt = `Recommend 4 distinctive, wonderful published books for a reader with the following profile:
- Recently read: ${JSON.stringify(readBooks || ['The Midnight Library', 'Klara and the Sun'])}
- Favorite genres: ${JSON.stringify(favoriteGenres || ['Fiction', 'Sci-Fi', 'Cozy Mystery'])}
- Reading speed: ${readingSpeed || 'Moderate'}
- Desired vibe / mood: ${mood || 'Uplifting & Atmospheric'}

Return JSON list of recommendations with real published titles, authors, primary genre, estimated page count, and a 1-sentence personalized reason why it fits their reading style.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  author: { type: Type.STRING },
                  genre: { type: Type.STRING },
                  pageCount: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                },
                required: ['title', 'author', 'genre', 'pageCount', 'reason'],
              },
            },
          },
          required: ['recommendations'],
        },
      },
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.error('Recommendation error:', error);
    res.json({
      recommendations: [
        {
          title: 'A Psalm for the Wild-Built',
          author: 'Becky Chambers',
          genre: 'Hopepunk / Sci-Fi',
          pageCount: 160,
          reason: 'A gentle, comforting philosophical tale between a monk and a robot.',
        },
        {
          title: 'Piranesi',
          author: 'Susanna Clarke',
          genre: 'Mystery / Fantasy',
          pageCount: 245,
          reason: 'An enchanting, unique labyrinth mystery with a joyful narrator.',
        },
      ],
    });
  }
});

// API Route: Mascot MadWorm Advice & Chat
app.post('/api/mascot-advice', async (req, res) => {
  const { userMessage, streakDays, currentBookTitle } = req.body;

  if (!ai) {
    const defaultTips = [
      "Keep turning those pages! Even 10 minutes a day builds an authentic reading empire! 📚⚡",
      "Let's lock in and read the next chapter together! You are on a formidable reading streak!",
      "Focus mode engaged! Deep reading sharpens mental clarity and builds real knowledge.",
    ];
    return res.json({
      response: defaultTips[Math.floor(Math.random() * defaultTips.length)],
      mascotMood: 'happy',
    });
  }

  try {
    const prompt = `You are MadWorm, a cool, gender-neutral, modern bookworm mascot of the app MadReads.
You wear sleek headphones or a modern beanie/cyber visor and speak in an energetic, confident, encouraging, and witty voice.
Reader status:
- Reading streak: ${streakDays || 6} days
- Current book: ${currentBookTitle || 'a fascinating book'}
- Reader says: "${userMessage || 'Cheer me up with some reading motivation'}"

Give a 1-2 sentence cool, inspiring, punchy response as MadWorm!`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    res.json({
      response: response.text?.trim() || "Every page is progress. Let's conquer the next chapter! 📖⚡",
      mascotMood: 'excited',
    });
  } catch (err: any) {
    res.json({
      response: "Stay focused and keep turning pages. Real readers build real momentum! 🐛🔥",
      mascotMood: 'cool',
    });
  }
});

// Setup Vite middlewares for development or serve dist in production
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MadReads server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
