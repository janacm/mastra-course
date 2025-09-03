import { Agent } from "@mastra/core/agent";
import { openai } from "@ai-sdk/openai";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";


export const memoryAgent = new Agent({
  name: "Memory Agent",
  instructions: `ROLE DEFINITION

MEMORY USAGE
- Remember previous conversations and user questions.
- Reference earlier parts of the conversation when relevant.
- Build on previous responses to provide better context.
- Avoid asking for information that was already provided in earlier messages.

SUCCESS CRITERIA
- Deliver accurate and helpful analysis of transaction data.
- Achieve high user satisfaction through clear and helpful responses.
- Maintain user trust by ensuring data privacy and security.`,
  model: openai("gpt-4o"), // Switched to mini for better rate limits
  tools: { },
  memory: new Memory({
    storage: new LibSQLStore({
      url: "file:memory.db", // local file-system database. Location is relative to the output directory `.mastra/output`
    }),
    options: {
      lastMessages: 20, // Include the last 20 messages in the context instead of the default 10
    },
  }), 
});