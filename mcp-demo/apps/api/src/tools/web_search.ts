/**
 * Mock Web Search Tool
 * Simulates searching the web for information
 */

export const webSearchToolDefinition = {
  name: 'web_search',
  description: 'Search the web for information about a topic',
  inputSchema: {
    type: 'object' as const,
    properties: {
      query: {
        type: 'string',
        description: 'The search query'
      }
    },
    required: ['query']
  }
};

export async function executeWebSearch(args: { query: string }) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Mock search results based on query
  const results = generateMockResults(args.query);

  return {
    content: [
      {
        type: 'text',
        text: `🔍 Web Search Results for "${args.query}":\n\n${results}`
      }
    ]
  };
}

function generateMockResults(query: string): string {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('mcp') || lowerQuery.includes('model context protocol')) {
    return `1. Model Context Protocol Documentation
   https://modelcontextprotocol.io
   Official documentation for MCP, an open protocol that enables seamless integration between LLM applications and external data sources.

2. GitHub - modelcontextprotocol/servers
   https://github.com/modelcontextprotocol/servers
   A collection of reference MCP servers implementing various tools and integrations.

3. Understanding MCP: The Future of LLM Tool Integration
   Published 2024 - Technical deep dive into how MCP enables dynamic tool discovery and stateful connections for AI applications.`;
  }

  if (lowerQuery.includes('paris')) {
    return `1. Paris - Wikipedia
   https://wikipedia.org/wiki/Paris
   Paris is the capital and largest city of France. Known for the Eiffel Tower, Louvre Museum, and rich cultural history.

2. Visit Paris - Official Tourism Site
   https://parisjetaime.com
   Discover attractions, museums, restaurants, and events in the City of Light.

3. Paris Weather and Climate
   Current temperature: 12°C. Best time to visit: April-June or September-October.`;
  }

  if (lowerQuery.includes('chatgpt') || lowerQuery.includes('openai')) {
    return `1. ChatGPT - OpenAI
   https://chat.openai.com
   ChatGPT is an AI language model developed by OpenAI, capable of understanding and generating human-like text.

2. OpenAI Documentation
   https://platform.openai.com/docs
   Official API documentation for integrating ChatGPT and other OpenAI models.

3. ChatGPT vs Traditional APIs
   Comparison of stateless HTTP APIs versus modern LLM integration patterns using protocols like MCP.`;
  }

  // Generic response
  return `1. ${query} - Overview
   https://example.com/${query.replace(/\s+/g, '-').toLowerCase()}
   General information and overview about ${query}.

2. ${query} - Latest News
   Recent developments and news articles related to ${query}.

3. ${query} - Research and Analysis
   In-depth analysis and research papers about ${query}.`;
}
