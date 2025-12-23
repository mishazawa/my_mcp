import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { Router } from "express";
import { randomUUID } from "node:crypto";
import { store } from "./sessions.js";
import { getServer } from "./server.js";
const router = Router();

function handleSession(sessionId: string | undefined, isInitialize: boolean) {
  const sessions = store.getState().sessions;
  return new Promise<StreamableHTTPServerTransport>((resolve, reject) => {
    if (sessionId && sessions[sessionId]) return resolve(sessions[sessionId]);
    if (!sessionId && isInitialize) {
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        enableJsonResponse: true,
        onsessioninitialized: (sessionId) => {
          console.log(`Session initialized with ID: ${sessionId}`);
          store.getState().createSession(sessionId, transport);
        },
        onsessionclosed: (sessionId) => {
          console.log(`Session closed with ID: ${sessionId}`);
          store.getState().deleteSession(sessionId);
        },
      });
      return resolve(transport);
    }
    return reject();
  });
}

router
  .route("/mcp")
  .get((_, res) => {
    // Handle GET requests for SSE streams according to spec
    return res.status(405).set("Allow", "POST").send("Method Not Allowed");
  })
  .post(async (req, res) => {
    try {
      const transport = await handleSession(
        req.headers["mcp-session-id"] as string | undefined,
        isInitializeRequest(req.body),
      );

      try {
        const server = getServer();
        await server.connect(transport);
      } catch {
        console.log("OK, it's already connected or something....");
      }

      try {
        await transport.handleRequest(req, res, req.body);
      } catch (error) {
        console.error("Error handling MCP request:", error);
        if (!res.headersSent) {
          res.status(500).json({
            jsonrpc: "2.0",
            error: {
              code: -32603,
              message: "Internal server error",
            },
            id: null,
          });
        }
      } finally {
        await transport.close();
      }
    } catch {
      return res.status(400).json({
        jsonrpc: "2.0",
        error: {
          code: -32000,
          message: "Bad Request: No valid session ID provided",
        },
        id: null,
      });
    }
  });

export default router;
