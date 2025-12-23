import z from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function register(server: McpServer) {
  server.registerTool(
    "bmi_calculator",
    {
      title: "BMI Calculator",
      description: "Calculate Body Mass Index",
      inputSchema: {
        weightKg: z.number(),
        height: z.number(),
      },
      outputSchema: { bmi: z.number() },
    },
    async function bmiImplementation({ weightKg, height }) {
      const heightM = height / 100;
      const output = { bmi: weightKg / (heightM * heightM) };
      return {
        content: [{ type: "text", text: JSON.stringify(output) }],
        structuredContent: output,
      };
    },
  );
}
