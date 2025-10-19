export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Mock HTTP client that simulates traditional API calls to ChatGPT
 * In a real app, this would use fetch() to call an actual API
 */
export class HTTPClient {
  private conversationHistory: Message[] = [];

  /**
   * Simulates sending a message to ChatGPT via HTTP
   * Each call is independent (stateless) - connection closes after response
   */
  async sendMessage(userMessage: string): Promise<string> {
    // Simulate network delay
    await this.delay(800);

    // Add user message to local history (client-side state management)
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    // Mock response based on message content
    const response = this.generateMockResponse(userMessage);

    // Add assistant response to local history
    this.conversationHistory.push({
      role: 'assistant',
      content: response
    });

    return response;
  }

  /**
   * Get the full conversation history
   * In real HTTP mode, this would be sent with every request
   */
  getHistory(): Message[] {
    return this.conversationHistory;
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.conversationHistory = [];
  }

  /**
   * Generate a mock response based on user input
   */
  private generateMockResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    // Search-related queries
    if (lowerMessage.includes('search')) {
      return "I'm sorry, I cannot perform web searches in HTTP mode. I can only respond with text based on my training data. To search the web, I would need access to a search tool via MCP.";
    }

    // Database-related queries
    if (lowerMessage.includes('database') || lowerMessage.includes('query')) {
      return "I cannot access databases in HTTP mode. I can only provide information from my training data. Database access would require MCP tool integration.";
    }

    // File-related queries
    if (lowerMessage.includes('file') || lowerMessage.includes('read')) {
      return "I cannot read files on your computer in HTTP mode. I can only respond with text. File access would require MCP tools.";
    }

    // General greeting
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return "Hello! I'm ChatGPT running in HTTP mode. I can chat with you, but I don't have access to tools like web search or file reading. Each message you send creates a new HTTP request.";
    }

    // Question about capabilities
    if (lowerMessage.includes('what can you do') || lowerMessage.includes('capabilities')) {
      return "In HTTP mode, I can only respond with text based on my training data. I cannot:\n\n- Search the web\n- Read files\n- Query databases\n- Execute code\n\nEvery message you send creates a new HTTP request, and I must send the entire conversation history each time to maintain context.";
    }

    // Default response
    return `I received your message: "${message}". In HTTP mode, I can chat with you, but I don't have access to external tools. Notice that each message creates a new HTTP request that closes after I respond.`;
  }

  /**
   * Simulate network delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const httpClient = new HTTPClient();
