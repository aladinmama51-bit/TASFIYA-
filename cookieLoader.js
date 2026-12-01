const fs = require("fs");
const path = require("path");

function loadAppState(filePath = "appstate.json") {
  const fullPath = path.resolve(__dirname, filePath);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`appstate file not found at: ${fullPath}`);
  }

  const rawData = fs.readFileSync(fullPath, "utf8");
  const parsed = JSON.parse(rawData);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("appstate.json must be a non-empty JSON array");
  }

  return parsed;
}

module.exports = { loadAppState };
  
