const { spawn } = require("child_process");
const axios = require("axios");
const express = require("express");
const path = require("path");
const logger = require("./utils/log");
const { loadAppState } = require("./cookieLoader");

///////////////////////////////////////////////////////////
//========= Create website for dashboard/uptime =========//
///////////////////////////////////////////////////////////

const app = express();
const port = process.env.PORT || 8080;

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "/index.html"));
});

app
  .listen(port, () => {
    logger(`Server is running on port ${port}...`, "[ Starting ]");
  })
  .on("error", (err) => {
    if (err.code === "EACCES") {
      logger(`Permission denied. Cannot bind to port ${port}.`, "[ Error ]");
    } else {
      logger(`Server error: ${err.message}`, "[ Error ]");
    }
  });

/////////////////////////////////////////////////////////
//========= Create start bot and make it loop =========//
/////////////////////////////////////////////////////////

global.countRestart = global.countRestart || 0;

function startBot(message) {
  if (message) logger(message, "[ Starting ]");

  const child = spawn(
    "node",
    ["--trace-warnings", "--async-stack-traces", "Main.js"],
    {
      cwd: __dirname,
      stdio: "inherit",
      shell: true,
    }
  );

  child.on("close", (codeExit) => {
    if (codeExit !== 0 && global.countRestart < 5) {
      global.countRestart += 1;
      logger(
        `Bot exited with code ${codeExit}. Restarting... (${global.countRestart}/5)`,
        "[ Restarting ]"
      );
      startBot();
    } else {
      logger(`Bot stopped after ${global.countRestart} restarts.`, "[ Stopped ]");
    }
  });

  child.on("error", (error) => {
    logger(`An error occurred: ${JSON.stringify(error)}`, "[ Error ]");
  });
}

////////////////////////////////////////////////
//========= Check update from Github =========//
////////////////////////////////////////////////

axios
  .get(
    "https://raw.githubusercontent.com/shahadat-sahu/SHAHADAT-CHAT-BOT/main/package.json"
  )
  .then((res) => {
    logger(res.data.name, "[ NAME ]");
    logger(`Version: ${res.data.version}`, "[ VERSION ]");
    logger(res.data.description, "[ DESCRIPTION ]");
  })
  .catch((err) => {
    logger(`Failed to fetch update info: ${err.message}`, "[ Update Error ]");
  });

////////////////////////////////////////////////
//========= Validate cookie & start bot ========//
////////////////////////////////////////////////

try {
  loadAppState("appstate.json");
} catch (err) {
  logger(`Cookie check warning: ${err.message}`, "[ Cookie ]");
}

startBot();
      
