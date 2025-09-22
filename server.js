import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Path to events file
const eventsFile = path.join(__dirname, "data", "events.json");

// Utility: read events
function readEvents() {
  try {
    const data = fs.readFileSync(eventsFile, "utf-8");
    return JSON.parse(data || "[]");
  } catch {
    return [];
  }
}

// Utility: write events
function writeEvents(events) {
  fs.writeFileSync(eventsFile, JSON.stringify(events, null, 2));
}

// --- Task 1: POST /api/events (Create Event) ---
app.post("/api/events", (req, res) => {
  const { title, description, date, location, maxAttendees } = req.body;

  // Validation
  if (!title || !date || !location || !maxAttendees) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  if (typeof maxAttendees !== "number" || maxAttendees <= 0) {
    return res.status(400).json({ error: "maxAttendees must be a positive integer" });
  }

  const newEvent = {
    eventId: "EVT-" + Date.now(),
    title: String(title).trim(),
    description: description ? String(description).trim() : "",
    date: String(date).trim(),
    location: String(location).trim(),
    maxAttendees,
    currentAttendees: 0,
    status: "upcoming",
  };

  const events = readEvents();
  events.push(newEvent);
  writeEvents(events);

  res.status(201).json(newEvent);
});

// --- Task 2: GET /api/events (List Events) ---
app.get("/api/events", (req, res) => {
  try {
    const events = readEvents();
    res.json(events);
  } catch {
    res.status(500).json({ error: "Could not read events file" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
