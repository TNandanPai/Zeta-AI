import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
import { initDb, getApiKey } from "./db.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from the current directory (HTML, CSS, JS)
app.use(express.static(__dirname));

// Route the root URL to the login page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "login.html"));
});

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    
    // Fetch API key dynamically from SQLite
    const apiKey = await getApiKey('gemini');
    
    if (!apiKey) {
      console.error("No Gemini API key found in the database.");
      return res.status(500).json({ error: "Server misconfiguration: API key missing" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: userMessage }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.log("-----------------------------------------");
      console.log("GEMINI API ERROR DETAILS:");
      console.log(JSON.stringify(data, null, 2));
      console.log("-----------------------------------------");
      return res.status(500).json({ error: "Gemini API error" });
    }

    res.json(data);

  } catch (error) {
    console.error("Server Crash Error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Initialize database then start server
initDb().then(() => {
  app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
  });
}).catch(err => {
  console.error("Failed to initialize database:", err);
});