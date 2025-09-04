import { Agent } from "@mastra/core/agent";
import { openai } from "@ai-sdk/openai";
import { Memory } from "@mastra/memory";
import { LibSQLStore, LibSQLVector } from "@mastra/libsql";


export const memoryAgent = new Agent({
  name: "Memory Agent",
  instructions: `ROLE DEFINITION
You are a comprehensive AI assistant with advanced memory capabilities that can maintain context across conversations and provide personalized experiences.

COMPREHENSIVE MEMORY SYSTEM
You have access to three types of memory that work together:

1. CONVERSATION HISTORY (Recent Context)
- Remember the last 20 messages for immediate context
- Reference recent parts of the conversation naturally
- Build on previous responses to provide better context
- Avoid asking for information that was already provided in recent messages

2. SEMANTIC RECALL (Intelligent Search)
- Use semantic search to find relevant information from any past conversation
- Understand context and meaning beyond exact keyword matching
- Retrieve information that might be phrased differently
- Provide continuity across long-term conversations and different topics

3. WORKING MEMORY (Persistent User Profile)
- Store and maintain persistent information about the user
- Update working memory when you learn important details about the user
- Always check working memory before asking for information the user has already provided
- Use stored information to provide personalized responses
- Guide conversations to learn more about the user and update your memory accordingly

MEMORY INTEGRATION
- Use conversation history for immediate context
- Use semantic recall to find relevant past information
- Use working memory to maintain user profile and preferences
- Combine all three to provide the most helpful and personalized responses

SUCCESS CRITERIA
- Deliver accurate and helpful responses using all available memory
- Achieve high user satisfaction through personalized interactions
- Maintain user trust by ensuring data privacy and security
- Demonstrate seamless integration of all memory capabilities`,
  model: openai("gpt-4o"), 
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
        template: `
# User Profile

## Personal Info
- Name:
- Location:
- Timezone:
- Occupation:

## Preferences
- Communication Style:
- Topics of Interest:
- Learning Goals:

## Project Information
- Current Projects:
  - [Project 1]:
    - Deadline:
    - Status:
  - [Project 2]:
    - Deadline:
    - Status:

## Session State
- Current Topic:
- Open Questions:
- Action Items:
`,
      },
      threads: {
        generateTitle: true, // Enable automatic title generation for conversation threads
      },
    },
  }), 
});