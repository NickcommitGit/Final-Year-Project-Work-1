import express from 'express';
import fetch from 'node-fetch';
import path from 'path';
import cors from 'cors';
import 'dotenv/config';

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.resolve(process.cwd(), 'public')));

// Filter unwanted lines
function filterSetupInstructions(response) {
  const unwantedPhrases = [
    "installation", "setup", "configuration", "download", "install",
    "step-by-step", "guide", "follow", "please", "note", "steps",
    "absolutely", "yes", "certainly", "additional tips",
    "practice and revision", "good luck"
  ];
  return response.split('\n')
    .filter(line => !unwantedPhrases.some(phrase => line.toLowerCase().includes(phrase)))
    .join('\n');
}

// Limit by number of days
function limitResponseToDays(response, maxDays) {
  const lines = response.split('\n').filter(line => line.trim() !== '');
  const limited = [];
  let daysFound = 0;

  for (let line of lines) {
    if (/^Day\s*\d+/i.test(line)) {
      daysFound++;
    }
    if (daysFound <= maxDays) {
      limited.push(line);
    } else {
      break;
    }
  }

  return limited.join('\n');
}

// Route
app.post('/api/generate-response', async (req, res) => {
  const { prompt, maxDays = 45 } = req.body;
  if (!prompt) {
    return res.status(400).json({ response: "Prompt is required." });
  }

  try {
    const apiKey = process.env.HUGGING_FACE_API_KEY;
    const endpoint = 'https://api.sarvam.ai/v1/chat/completions';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "sarvam-m",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1200
      })
    });

    if (!response.ok) {
      console.error('Error from model API:', response.statusText);
      return res.status(500).json({ response: 'Error generating response from AI.' });
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || 'No response generated.';

    const cleaned = filterSetupInstructions(aiResponse);
    const limited = limitResponseToDays(cleaned, maxDays);

    res.json({ response: limited });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ response: "Error generating response. Please try again later." });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
