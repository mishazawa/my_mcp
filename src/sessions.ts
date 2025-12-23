import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createStore } from "zustand/vanilla";
import { immer } from "zustand/middleware/immer";

interface ServerState {
  sessions: Record<string, StreamableHTTPServerTransport>;
  createSession: (id: string, transport: StreamableHTTPServerTransport) => void;
  deleteSession: (id: string) => void;
}

export const store = createStore<ServerState>()(
  immer((set) => ({
    sessions: {},
    createSession: (id, transport) =>
      set((state) => {
        state.sessions[id] = transport;
      }),
    deleteSession: (id: string) =>
      set((state) => {
        delete state.sessions[id];
      }),
  })),
);
