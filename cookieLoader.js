const fs = require("fs");
const path = require("path");

function loadAppState(appStatePath = path.join(__dirname, "appstate.json")) {
  // 1. Try local appstate.json first
  if (fs.existsSync(appStatePath)) {
    const raw = fs.readFileSync(appStatePath, "utf8").trim();
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  }

  // 2. Fallback to environment variable (JSON string or base64 JSON)
  const envState = process.env.FB_APPSTATE;
  if (envState && envState.trim()) {
    const trimmed = envState.trim();
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      const decoded = Buffer.from(trimmed, "base64").toString("utf8");
      const parsed = JSON.parse(decoded);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  }

  throw new Error(
    "Valid appstate not found. Add cookies to appstate.json or set FB_APPSTATE."
  );
}

module.exports = { loadAppState };
