import "dotenv/config";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import router from "./router.js";
import { createServer } from "./server.js";

createServer();
const app = createMcpExpressApp();

app.use(router);

app.listen(process.env.PORT, (error) => {
  if (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
  console.log(
    `MCP Streamable HTTP Server listening on port ${process.env.PORT}`,
  );
});

// Handle server shutdown
process.on("SIGINT", async () => {
  console.log("Shutting down server...");
  process.exit(0);
});
