# CivicPulse — Informed Citizen's Journey

CivicPulse is a Digital Voting Assistant designed to guide users from zero political knowledge to becoming informed voters through an interactive, scroll-based journey.

## Features
- **Eligibility Check:** Real-time validation of voter eligibility in India.
- **Education Hub:** AI-summarized insights into the Model Code of Conduct, Anti-Defection Law, and EVM/VVPAT tech.
- **Virtual Voting Booth:** A simulated voting experience complete with VVPAT slip animation.
- **Match My Vote Dashboard:** Calculate your alignment with candidates based on your specific priorities (Economy, Education, etc.).
- **Rumor Scanner:** AI-powered verification of political claims and rumors.
- **Election Assistant:** A helpful chatbot the answer common questions about the voting process.

## Tech Stack
- **Frontend:** React 18, Tailwind CSS v4, Framer Motion, Axios.
- **Backend:** Node.js, Express (Integrated with Vite).
- **Database:** Firebase Firestore.
- **AI:** Mock AI services (extensible to Gemini/OpenAI).

## Prerequisites
- Node.js 20+
- A Google AI Studio environment with Firebase provisioned.

## Local Setup
1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Seed Data:**
   ```bash
   npm run seed
   ```
3. **Start Development Server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## Environment Variables
- `GEMINI_API_KEY`: Required for real AI integration (handled by AI Studio).
- `CLIENT_ORIGIN`: Allowed origin for CORS (defaulted in server.ts).
- `PORT`: Server port (default 3000).

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Service health check |
| POST | `/api/v1/match` | Calculate vote matching |
| POST | `/api/v1/ai/explain` | Get AI explanation for topics |
| POST | `/api/v1/ai/verify` | Verify claims/rumors |
| POST | `/api/v1/ai/chat` | Chat with election assistant |

## Implementation Details
- **Match Score Formula:** `(Σ (priority_weight * candidate_score) / Σ (priority_weight * 5)) * 100`
- **Security:** Rooted in the "Eight Pillars of Hardened Firebase Rules" including path hardening and validation blueprints.
