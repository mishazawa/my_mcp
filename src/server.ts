import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { register as bmiTool } from "./tools/bmi.js";

export let server: McpServer;

export function createServer() {
  server = new McpServer(
    {
      name: "my_mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );
  // register tools
  bmiTool(server);
}

export function getServer() {
  return server;
}
