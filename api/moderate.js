const UNAVAILABLE_RESPONSE = {
  allowed: false,
  reason: 'Moderation is unavailable right now. Please try again in a moment.',
};

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const SYSTEM_PROMPT = `You are a content moderator for an anonymous college confession wall ("Campus Confessions").
Classify the submitted user text as allowed (true) or blocked (false).

BLOCK (allowed: false) if the text contains ANY of the following in English, Roman Hindi / Hinglish, or Punjabi (including leetspeak, dropped-vowel spellings, repeated letters, or spaced/dotted letters):
1. Bullying, targeted harassment, threats, doxxing, or hate speech.
2. Abusive language, slurs, or gaalis (English, Roman Hindi, or Punjabi, including dropped-vowel and spaced spellings).
3. Explicit sexual content, sexual terms, or sexual solicitation.
4. Personal identifying information: phone numbers, email addresses, roll numbers, hostel/room numbers, block numbers, social media handles, links/URLs, or full names identifying a specific private student.

ALLOW (allowed: true) normal anonymous college confessions, mild romantic crush confessions without personal identifying info, academic vents, campus humor, and supportive comments.

Respond strictly with valid JSON matching:
{"allowed": true, "reason": ""} or {"allowed": false, "reason": "short friendly reason"}`;

function parseModerationJson(rawText) {
  if (typeof rawText !== 'string') return null;

  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) return null;

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      allowed: false,
      reason: 'Method not allowed.',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({
        allowed: false,
        reason: 'Invalid request payload.',
      });
    }
  }

  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text) {
    return res.status(400).json({
      allowed: false,
      reason: 'Please enter a message before posting.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Gemini moderation error: GEMINI_API_KEY is not set.');
    return res.status(503).json(UNAVAILABLE_RESPONSE);
  }

  try {
    const geminiRes = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text }],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiRes.ok) {
      const errorBody = await geminiRes.text().catch(() => '');
      console.error(
        'Gemini moderation HTTP error:',
        geminiRes.status,
        errorBody,
      );
      return res.status(503).json(UNAVAILABLE_RESPONSE);
    }

    const geminiData = await geminiRes.json();

    const candidate = geminiData?.candidates?.[0];
    if (
      geminiData?.promptFeedback?.blockReason ||
      candidate?.finishReason === 'SAFETY'
    ) {
      return res.status(200).json({
        allowed: false,
        reason: 'This message is not allowed. Keep it kind and anonymous.',
      });
    }

    const parts = Array.isArray(candidate?.content?.parts)
      ? candidate.content.parts
      : [];
    const rawOutput = parts
      .filter((part) => !part.thought && typeof part.text === 'string')
      .map((part) => part.text)
      .join('');

    const parsed = parseModerationJson(rawOutput);
    if (!parsed) {
      console.error('Gemini moderation invalid JSON reply:', rawOutput);
      return res.status(503).json(UNAVAILABLE_RESPONSE);
    }

    if (parsed.allowed === true || parsed.decision === 'ALLOW') {
      return res.status(200).json({ allowed: true, reason: '' });
    }

    if (parsed.allowed === false || parsed.decision === 'BLOCK') {
      const reason =
        typeof parsed.reason === 'string' && parsed.reason.trim()
          ? parsed.reason.trim()
          : 'This message is not allowed. Keep it kind and anonymous.';
      return res.status(200).json({ allowed: false, reason });
    }

    console.error('Gemini moderation unexpected JSON shape:', parsed);
    return res.status(503).json(UNAVAILABLE_RESPONSE);
  } catch (err) {
    console.error('Gemini moderation request failed:', err?.message || err);
    return res.status(503).json(UNAVAILABLE_RESPONSE);
  }
}
