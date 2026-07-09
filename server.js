import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "dist")));

// ── In-memory waiter call store (resets on server restart) ──────────────────
const waiterCalls = [];

// Customer presses "Call Waiter" → POST here
app.post("/api/waiter-call", (req, res) => {
  const { tableId, tableName } = req.body || {};
  const call = {
    id: Date.now().toString(),
    tableId: tableId || "Unknown",
    tableName: tableName || tableId || "Unknown Table",
    time: new Date().toISOString(),
    status: "pending",
  };
  waiterCalls.unshift(call);
  if (waiterCalls.length > 100) waiterCalls.splice(100);
  console.log(`[Waiter Call] ${call.tableName} at ${call.time}`);
  res.json({ success: true, call });
});

// Admin panel polls this to get pending/recent calls
app.get("/api/waiter-calls", (req, res) => {
  const since = req.query.since || "0";
  const calls = waiterCalls.filter((c) => c.id > since);
  res.json(calls);
});

// Admin dismisses a call
app.patch("/api/waiter-call/:id/resolve", (req, res) => {
  const call = waiterCalls.find((c) => c.id === req.params.id);
  if (call) {
    call.status = "resolved";
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Not found" });
  }
});

// SPA fallback
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// Start local dev server only when not running on Vercel
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Vercel serverless handler
export default app;
