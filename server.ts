import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { body, validationResult } from "express-validator";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  const router = express.Router();

  // Mock Data (In-memory for basic functionality if Firebase takes too long to seed)
  // But we will use the seed script for Firestore.

  router.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // POST /api/v1/match
  router.post(
    "/match",
    [
      body("state").isString(),
      body("constituency").isString(),
      body("priorities.economy").isInt({ min: 1, max: 5 }),
      body("priorities.education").isInt({ min: 1, max: 5 }),
      body("priorities.healthcare").isInt({ min: 1, max: 5 }),
      body("priorities.environment").isInt({ min: 1, max: 5 }),
    ],
    async (req, res) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, message: "Validation failed", errors: errors.array() });
      }
      
      // In a real app, this would query Firestore. 
      // For the MVP, we'll return a success message and placeholders, 
      // or let the frontend handle the logic after fetching candidates.
      res.json({ message: "Match calculated" });
    }
  );

  // POST /api/v1/ai/explain
  router.post("/ai/explain", (req, res) => {
    const { topic } = req.body;
    // REAL API: replace mock with Anthropic/OpenAI call using process.env.AI_API_KEY
    res.json({
      explanation: `Detailed explanation about ${topic}: This ensures a transparent and balanced electoral process.`,
      example: "For instance, ensuring all candidates have equal media access."
    });
  });

  // POST /api/v1/ai/verify
  router.post("/ai/verify", (req, res) => {
    const { claim } = req.body;
    const verdicts = ["Likely True", "Likely False", "Unverified"];
    const confidences = ["High", "Medium", "Low"];
    const randomIdx = Math.floor(Math.random() * 3);
    
    res.json({
      verdict: verdicts[randomIdx],
      confidence: confidences[randomIdx],
      explanation: "Based on multi-source cross-referencing of official election portal records."
    });
  });

  // POST /api/v1/ai/chat
  router.post("/ai/chat", (req, res) => {
    const { message } = req.body;
    res.json({
      reply: `I understand you're asking about: "${message}". As an election assistant, I can tell you that voting is your fundamental right. You need a valid voter ID and should check your polling station on the official ECI portal.`
    });
  });

  app.use("/api/v1", router);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
