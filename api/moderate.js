const UNAVAILABLE_RESPONSE = {
  allowed: false,
  reason: 'Moderation is unavailable right now. Please try again in a moment.',
};

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const SYSTEM_PROMPT = `You are a content moderator for an anonymous college confession wall ("Campus Confessions").
Classify the submitted user text as ALLOW or BLOCK.

BLOCK if the text contains ANY of the following (in English, Hindi, or Hinglish, including leetspeak or spacing tricks):
1. Bullying, targeted harassment, threats, doxxing, or hate speech.
2. Abusive language, slurs, or severe profanity directed at someone (including Hinglish gaalis).
3. Personal identifying information: phone numbers, email addresses, roll numbers, hostel/room numbers, social media handles, links/URLs, or full names identifying a specific private student.

ALLOW normal anonymous confessions, harmless crushes without identifying info, academic vents, campus humor, and supportive comments.

Respond strictly with valid JSON matching:
{"decision":"ALLOW"|"BLOCK","reason":"short friendly reason if BLOCK, empty string if ALLOW"}`;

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
      return res.status(503).json(UNAVAILABLE_RESPONSE);
    }

    const geminiData = await geminiRes.json();
    const rawOutput =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    const parsed = JSON.parse(rawOutput);
    if (parsed?.decision === 'ALLOW') {
      return res.status(200).json({ allowed: true, reason: '' });
    }

    if (parsed?.decision === 'BLOCK') {
      const reason =
        typeof parsed.reason === 'string' && parsed.reason.trim()
          ? parsed.reason.trim()
          : 'This message is not allowed. Keep it kind and anonymous.';
      return res.status(200).json({ allowed: false, reason });
    }

    return res.status(503).json(UNAVAILABLE_RESPONSE);
  } catch {
    return res.status(503).json(UNAVAILABLE_RESPONSE);
  }
}
