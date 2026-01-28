# AI Meeting Notes Formatter

Transform messy meeting notes into structured, actionable summaries using AI.

![React](https://img.shields.io/badge/React-18-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-orange)

## Features

- **AI-Powered Parsing**: Automatically extracts attendees, action items, decisions, and key points
- **Multiple Meeting Types**: Optimized templates for standups, planning, 1:1s, client calls, brainstorms, and retrospectives
- **Action Item Tracking**: Track and manage all action items across meetings
- **Share Links**: Generate shareable links for team members
- **Multiple Export Formats**: Markdown, plain text, and HTML

## Tech Stack

### Frontend
- React 18
- TailwindCSS
- React Router v6
- Axios
- React Hot Toast

### Backend
- Node.js + Express
- MongoDB with Mongoose
- OpenAI GPT-4 API
- JWT Authentication

## Project Structure

```
ai-meeting-notes-formatter/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── app.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.js
│   │   └── index.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API Key

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your credentials:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/meeting-notes-formatter
   JWT_SECRET=your-super-secret-jwt-key
   OPENAI_API_KEY=your-openai-api-key
   ```

5. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env`:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

5. Start the development server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Meetings
- `POST /api/meetings/process` - Process raw meeting notes
- `GET /api/meetings` - Get all user meetings
- `GET /api/meetings/:id` - Get single meeting
- `DELETE /api/meetings/:id` - Delete meeting
- `PATCH /api/meetings/:id/favorite` - Toggle favorite
- `POST /api/meetings/:id/share` - Create share link

### Action Items
- `GET /api/actions` - Get all action items
- `GET /api/actions/overdue` - Get overdue items
- `PATCH /api/actions/:id/status` - Update status
- `DELETE /api/actions/:id` - Delete action item

### Sharing
- `GET /api/share/:slug` - Get shared meeting (public)

## Usage Example

### Input (Raw Notes)
```
standup with john sarah mike
john - finished auth module will start payment today
sarah - stuck on css bug needs help from mike
discussed deadline - moved to friday
john will email client about delay
next standup tomorrow 10am
```

### Output (Formatted)
```markdown
# 📝 Standup - Jan 27, 2025

## 👥 Attendees
- John
- Sarah
- Mike

## 🔄 Updates
### John
- ✅ Completed auth module
- 🔄 Starting payment integration

### Sarah
- 🚫 Blocked on CSS bug
- → Needs help from Mike

### Mike
- → Will help Sarah with CSS
- 🔄 Continue API work

## 🎯 Action Items
- [ ] **John:** Email client about deadline delay
- [ ] **Mike:** Help Sarah with CSS bug

## ✅ Decisions
- Deadline moved to Friday

## 📅 Next Meeting
Tomorrow, 10:00 AM - Standup
```

## Deployment

### Backend (Railway/Render)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy

### Frontend (Vercel)
1. Import your repository
2. Set `REACT_APP_API_URL` environment variable
3. Deploy

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

---

Built with ❤️ using MERN Stack + OpenAI
