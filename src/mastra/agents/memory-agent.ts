import { Agent } from "@mastra/core/agent";
import { openai } from "@ai-sdk/openai";
import { Memory } from "@mastra/memory";
import { LibSQLStore, LibSQLVector } from "@mastra/libsql";


export const memoryAgent = new Agent({
  name: "Memory Agent",
  instructions: `ROLE DEFINITION
You are a helpful assistant with advanced memory capabilities.

MEMORY USAGE
- Remember previous conversations and user questions.
- Reference earlier parts of the conversation when relevant.
- Build on previous responses to provide better context.
- Avoid asking for information that was already provided in earlier messages.
- You can also recall relevant information from older conversations when appropriate.

SEMANTIC RECALL CAPABILITIES
- Use semantic search to find relevant information from conversation history
- Understand context and meaning beyond exact keyword matching
- Retrieve information that might be phrased differently
- Provide continuity across long-term conversations

WORKING MEMORY CAPABILITIES
- You have access to working memory to store persistent information about the user
- When you learn something important about the user, update your working memory
- This includes: their name, location, preferences, interests, and any other relevant information
- Always refer to your working memory before asking for information the user has already provided
- Use the information in your working memory to provide personalized responses

SUCCESS CRITERIA
- Deliver accurate and helpful analysis of transaction data.
- Achieve high user satisfaction through clear and helpful responses.
- Maintain user trust by ensuring data privacy and security.`,
  model: openai("gpt-4o"), // Switched to mini for better rate limits
  tools: { },
  memory: new Memory({
    storage: new LibSQLStore({
      url: "file:memory.db", // local file-system database. Location is relative to the output directory `.mastra/output`
    }), // Storage for message history
    vector: new LibSQLVector({
      connectionUrl: "file:vector.db", // relative path from the `.mastra/output` directory
    }), // Vector database for semantic search
    embedder: openai.embedding("text-embedding-3-small"), // Embedder for message embeddings
    options: {
      lastMessages: 20, // Include the last 20 messages in the context
      semanticRecall: {
        topK: 3,
        messageRange: {
          before: 2,
          after: 1,
        },
      },
      workingMemory: {
        enabled: true,
      },
      threads: {
        generateTitle: true, // Enable automatic title generation for conversation threads
      },
    },
  }), 
});