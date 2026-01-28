const OpenAI = require('openai');
const config = require('../config/config');

const openai = new OpenAI({
  apiKey: config.OPENAI_API_KEY
});

const meetingTypePrompts = {
  standup: `Extract: attendees, status updates per person (what they completed, what they're working on, blockers), action items with assignees, next meeting details if mentioned`,

  planning: `Extract: attendees, discussed items/features with any estimates mentioned, assigned tasks, sprint/project goals, action items with assignees`,

  '1on1': `Extract: attendees, discussion topics, feedback given or received, goals discussed, action items, follow-up items`,

  client: `Extract: attendees (identify who is client vs internal team if possible), requirements discussed, concerns or issues raised, decisions made, action items, next steps`,

  brainstorm: `Extract: attendees, ideas proposed (with who proposed them if mentioned), ideas that were selected or prioritized, parking lot items, action items`,

  retrospective: `Extract: attendees, what went well items, what could be improved items, action items for improvement`,

  general: `Extract: attendees, key discussion points, decisions made, action items with assignees, next meeting if mentioned`
};

const processNotes = async (rawNotes, meetingType = 'general') => {
  const typePrompt = meetingTypePrompts[meetingType] || meetingTypePrompts.general;

  const prompt = `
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

Respond ONLY with valid JSON in this exact structure (no markdown, no explanation):
{
  "title": "A concise meeting title based on the content",
  "attendees": ["Name1", "Name2"],
  "summary": "2-3 sentence summary of the meeting",
  "updates": [
    {
      "person": "PersonName",
      "items": [
        {"text": "What they mentioned/did", "status": "completed|in-progress|blocked|pending"}
      ]
    }
  ],
  "decisions": ["Decision 1", "Decision 2"],
  "discussionPoints": ["Topic discussed but not decided"],
  "actionItems": [
    {"assignee": "PersonName", "text": "Task description", "dueDate": "Date if mentioned or null", "priority": "low|medium|high"}
  ],
  "nextMeeting": {
    "title": "Next meeting title or null",
    "dateTime": "ISO date string if mentioned or null"
  },
  "tags": ["relevant", "tags", "for", "categorization"]
}
`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 2000
    });

    const content = response.choices[0].message.content;

    // Parse JSON response
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (parseError) {
      // Try to extract JSON from the response if it has extra text
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response as JSON');
      }
    }

    return {
      success: true,
      data: parsed,
      usage: response.usage
    };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  processNotes
};
