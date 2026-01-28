const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/config');

// Initialize providers
const openai = config.OPENAI_API_KEY ? new OpenAI({ apiKey: config.OPENAI_API_KEY }) : null;
const genAI = config.GEMINI_API_KEY ? new GoogleGenerativeAI(config.GEMINI_API_KEY) : null;

// Current provider (can be 'gemini' or 'openai')
const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';

const meetingTypePrompts = {
  standup: `Extract: attendees, status updates per person (what they completed, what they're working on, blockers), action items with assignees, next meeting details if mentioned`,
  planning: `Extract: attendees, discussed items/features with any estimates mentioned, assigned tasks, sprint/project goals, action items with assignees`,
  '1on1': `Extract: attendees, discussion topics, feedback given or received, goals discussed, action items, follow-up items`,
  client: `Extract: attendees (identify who is client vs internal team if possible), requirements discussed, concerns or issues raised, decisions made, action items, next steps`,
  brainstorm: `Extract: attendees, ideas proposed (with who proposed them if mentioned), ideas that were selected or prioritized, parking lot items, action items`,
  retrospective: `Extract: attendees, what went well items, what could be improved items, action items for improvement`,
  general: `Extract: attendees, key discussion points, decisions made, action items with assignees, next meeting if mentioned`
};

const buildPrompt = (rawNotes, meetingType) => {
  const typePrompt = meetingTypePrompts[meetingType] || meetingTypePrompts.general;

  return `
You are an expert meeting notes parser. Convert messy, unstructured meeting notes into a well-organized, structured format.

MEETING TYPE: ${meetingType.toUpperCase()}

RAW NOTES:
"""
${rawNotes}
"""

YOUR TASK:
${typePrompt}

IMPORTANT RULES:
1. Identify ALL people mentioned as attendees
2. Every task, todo, or action mentioned should become an action item with a clear assignee
3. Detect any dates or times mentioned for deadlines or next meetings
4. Distinguish between decisions (things agreed upon) vs discussions (things talked about)
5. Keep language professional but concise
6. If assignee is unclear, use "TBD"
7. For status, use: "completed" for done items, "in-progress" for ongoing work, "blocked" for stuck items, "pending" for future tasks

Respond ONLY with valid JSON in this exact structure (no markdown, no explanation, no code blocks):
{
  "title": "A concise meeting title based on the content",
  "attendees": ["Name1", "Name2"],
  "summary": "2-3 sentence summary of the meeting",
  "updates": [
    {
      "person": "PersonName",
      "items": [
        {"text": "What they mentioned/did", "status": "completed"}
      ]
    }
  ],
  "decisions": ["Decision 1", "Decision 2"],
  "discussionPoints": ["Topic discussed but not decided"],
  "actionItems": [
    {"assignee": "PersonName", "text": "Task description", "dueDate": null, "priority": "medium"}
  ],
  "nextMeeting": {
    "title": null,
    "dateTime": null
  },
  "tags": ["relevant", "tags"]
}`;
};

// Process with Gemini
const processWithGemini = async (rawNotes, meetingType) => {
  if (!genAI) throw new Error('Gemini API key not configured');

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const prompt = buildPrompt(rawNotes, meetingType);

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  // Clean and parse JSON
  let cleanText = text.trim();
  if (cleanText.startsWith('```json')) {
    cleanText = cleanText.slice(7);
  }
  if (cleanText.startsWith('```')) {
    cleanText = cleanText.slice(3);
  }
  if (cleanText.endsWith('```')) {
    cleanText = cleanText.slice(0, -3);
  }
  cleanText = cleanText.trim();

  return JSON.parse(cleanText);
};

// Process with OpenAI
const processWithOpenAI = async (rawNotes, meetingType) => {
  if (!openai) throw new Error('OpenAI API key not configured');

  const prompt = buildPrompt(rawNotes, meetingType);

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
    max_tokens: 2000
  });

  const content = response.choices[0].message.content;

  let cleanText = content.trim();
  const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleanText = jsonMatch[0];
  }

  return JSON.parse(cleanText);
};

// Main function - uses configured provider
const processNotes = async (rawNotes, meetingType = 'general') => {
  try {
    let parsed;

    if (AI_PROVIDER === 'gemini') {
      console.log('Using Gemini AI...');
      parsed = await processWithGemini(rawNotes, meetingType);
    } else {
      console.log('Using OpenAI...');
      parsed = await processWithOpenAI(rawNotes, meetingType);
    }

    return {
      success: true,
      data: parsed,
      provider: AI_PROVIDER
    };
  } catch (error) {
    console.error(`${AI_PROVIDER} API Error:`, error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  processNotes
};
