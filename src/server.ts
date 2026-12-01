
import app from "./app.js";
import config from "./config/env.js";
import { initDB } from "./config/db.js";

// https://github.com/Apollo-Level2-Web-Dev/B8A2?utm_source=chatgpt.com

const startServer = async () => {
  try {
    await initDB();

    app.listen(config.port, () => {
      console.log(`EventHive server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
