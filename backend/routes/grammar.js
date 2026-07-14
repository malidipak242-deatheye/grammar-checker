const express = require('express');
const router = express.Router();

// POST /api/grammar/check
router.post('/check', async (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Field "text" is required and must be a string.' });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a grammar checker. Correct the grammar of the given text and explain the changes. Respond ONLY in JSON format: {"original": "...", "corrected": "...", "explanation": "..."}',
          },
          { role: 'user', content: text },
        ],
        temperature: 0.2,
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API returned status ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    res.json(result);
  } catch (err) {
    clearTimeout(timeoutId);
    console.error('Grammar check error:', err);
    res.status(500).json({ 
      error: 'Failed to process grammar check.', 
      details: err.name === 'AbortError' ? 'The request to the external grammar service timed out.' : err.message 
    });
  }
});

module.exports = router;