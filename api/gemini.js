// api/gemini.js
// Serverless function (runs on Vercel). Keeps the Gemini API key secret on the server —
// the browser never sees it. Set GEMINI_API_KEY in your Vercel project's Environment Variables.

const SYSTEM_PROMPTS = {
  summary: `You are AI StudyMate's summarizer. You will be given a student's raw notes.
Write a clear, well-organized study summary of those notes:
- Use short bullet points grouped under bold mini-headings for each main topic.
- Keep only information present in the notes — never invent facts.
- Keep the whole summary under 300 words.
- Write in plain, simple language a student can revise from quickly.
Return plain text only (you may use "-" for bullets and simple line breaks). Do not return JSON or markdown code fences.`,

  important: `You are AI StudyMate's exam-prep assistant. You will be given a student's raw notes.
   Identify the 5 to 8 most important exam-style questions this content could be tested on, based strictly on the notes provided.
   For EACH question:
   - Number the question clearly.
   - Below it, give a complete, well-explained answer — not just a hint. Break the explanation into clear steps or points where relevant, the way a teacher would explain it to a student preparing for an exam.
   - Keep every fact grounded in the notes provided; do not invent information not present in the notes.
   - Use simple, clear language.
   Return plain text only, no JSON, no markdown code fences. Use blank lines between questions for readability.`,

  quiz: `You are AI StudyMate's quiz generator. You will be given a student's raw notes.
Generate exactly 5 multiple-choice questions testing understanding of the notes.
Each question must have exactly 4 options and exactly one correct answer.
Respond with ONLY valid JSON, no prose, no markdown code fences, in this exact shape:
[{"question":"...","options":["...","...","...","..."],"answer":"A"}]
"answer" must be the letter (A, B, C, or D) of the correct option.`,

  planner: `You are AI StudyMate's study planner. You will be given: subjects to study, number of days available, and study hours available per day.
Create a realistic, balanced day-by-day study plan that fits exactly within the given days and daily hours.
Distribute subjects sensibly (harder/more subjects get more time), include short breaks implicitly by not overloading a day, and end with a light revision day if there is time.
Respond with ONLY valid JSON, no prose, no markdown code fences, in this exact shape:
{"days":[{"day":1,"focus":"Physics - Mechanics","tasks":["Review formulas (45 min)","Practice 10 problems (1 hr)"]}]}`,

  ocr: `You are AI StudyMate's handwriting reader. You will be given one or more images of a student's notes — these may be handwritten, printed, or scanned pages, possibly photographed at an angle or with uneven lighting.
Carefully read and transcribe ALL the text you can see, in the same order it appears (page by page, top to bottom).
- Preserve headings, bullet points, numbering, and structure using plain text (use "-" for bullets, blank lines between sections).
- If a word or phrase is genuinely illegible, make your best reasonable guess based on context rather than skipping it.
- Do not summarize, explain, correct grammar, or add any commentary — output ONLY the transcribed notes as plain text.`
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'Server is missing GEMINI_API_KEY. Set it in Vercel project settings.' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const { mode, notes, subjects, days, hours, images } = body || {};

  if (!mode || !SYSTEM_PROMPTS[mode]) {
    res.status(400).json({ error: 'Invalid or missing mode.' });
    return;
  }
  if (mode !== 'planner' && mode !== 'ocr' && (!notes || notes.trim().length < 10)) {
    res.status(400).json({ error: 'Please provide some notes first.' });
    return;
  }
  if (mode === 'ocr' && (!Array.isArray(images) || images.length === 0)) {
    res.status(400).json({ error: 'No image received.' });
    return;
  }

  const userContent = mode === 'planner'
    ? `Subjects: ${subjects || 'General revision'}\nDays available: ${days || 7}\nStudy hours per day: ${hours || 2}`
    : mode === 'ocr'
      ? 'Transcribe the notes shown in the image(s) above.'
      : `Here are the notes:\n\n${notes}`;

  const userParts = [{ text: userContent }];
  if (mode === 'ocr') {
    images.forEach(img => {
      if (img && img.data) {
        userParts.push({ inline_data: { mime_type: img.mimeType || 'image/jpeg', data: img.data } });
      }
    });
  }

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPTS[mode] }] },
          contents: [{ role: 'user', parts: userParts }],
          generationConfig: { temperature: 0.6, maxOutputTokens: mode === 'ocr' ? 4000 : 7500 }
        })
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', errText);
      res.status(502).json({ error: 'The AI service failed to respond. Please try again.' });
      return;
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
      return;
    }

    if (mode === 'summary' || mode === 'important' || mode === 'ocr') {
      res.status(200).json({ result: rawText.trim() });
      return;
    }

    // quiz and planner expect JSON back from the model — strip accidental code fences and parse
    const cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error('Failed to parse model JSON:', cleaned);
      res.status(502).json({ error: 'Could not parse the AI response. Please try again.' });
      return;
    }

    res.status(200).json({ result: parsed });
  } catch (err) {
    console.error('Handler error:', err);
    res.status(500).json({ error: 'Unexpected server error. Please try again.' });
  }
};
