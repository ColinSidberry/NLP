export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

export interface MCPMessage {
  direction: 'client->server' | 'server->client';
  method: string;
  params?: any;
  result?: any;
  timestamp: Date;
}

/**
 * Simplified MCP Client using HTTP JSON-RPC
 */
export class MCPClientWrapper {
  private baseUrl = 'http://localhost:3000/mcp';
  private connected = false;
  private requestId = 0;
  private messageListeners: Array<(message: MCPMessage) => void> = [];

  /**
   * Connect to MCP server (initialize handshake)
   */
  async connect(): Promise<void> {
    if (this.connected) {
      console.log('Already connected to MCP server');
      return;
    }

    try {
      console.log('🔌 Connecting to MCP server...');

      const params = {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        clientInfo: { name: 'chatgpt-demo-client', version: '1.0.0' },
      };

      // Log outgoing message
      this.logMessage({
        direction: 'client->server',
        method: 'initialize',
        params,
        timestamp: new Date(),
      });

      // Send initialize request
      const response = await this.sendRequest('initialize', params);

      // Log response
      this.logMessage({
        direction: 'server->client',
        method: 'initialize',
        result: response,
        timestamp: new Date(),
      });

      this.connected = true;
      console.log('✅ Connected to MCP server');
    } catch (error) {
      console.error('❌ Failed to connect to MCP server:', error);
      throw new Error('Could not connect to MCP server. Make sure it is running on http://localhost:3000');
    }
  }

  /**
   * Disconnect from MCP server
   */
  async disconnect(): Promise<void> {
    this.connected = false;
    console.log('🔌 Disconnected from MCP server');
  }

  /**
   * List available tools
   */
  async listTools(): Promise<MCPTool[]> {
    if (!this.connected) {
      throw new Error('Not connected to MCP server');
    }

    try {
      console.log('📋 Requesting tools list...');

      // Log outgoing message
      this.logMessage({
        direction: 'client->server',
        method: 'tools/list',
        params: {},
        timestamp: new Date(),
      });

      const response = await this.sendRequest('tools/list', {});

      // Log response
      this.logMessage({
        direction: 'server->client',
        method: 'tools/list',
        result: response,
        timestamp: new Date(),
      });

      return response.tools as MCPTool[];
    } catch (error) {
      console.error('Error listing tools:', error);
      throw error;
    }
  }

  /**
   * Call a tool
   */
  async callTool(name: string, args: Record<string, any>): Promise<string> {
    if (!this.connected) {
      throw new Error('Not connected to MCP server');
    }

    try {
      console.log(`🔧 Calling tool: ${name}`, args);

      const params = { name, arguments: args };

      // Log outgoing message
      this.logMessage({
        direction: 'client->server',
        method: 'tools/call',
        params,
        timestamp: new Date(),
      });

      const response = await this.sendRequest('tools/call', params);

      // Log response
      this.logMessage({
        direction: 'server->client',
        method: 'tools/call',
        result: response,
        timestamp: new Date(),
      });

      const content = response.content as Array<{ type: string; text: string }>;
      const resultText = content.map((item) => item.text).join('\n');

      return resultText;
    } catch (error) {
      console.error('Error calling tool:', error);
      throw error;
    }
  }

  /**
   * Send JSON-RPC request to server
   */
  private async sendRequest(method: string, params: any): Promise<any> {
    this.requestId++;

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: this.requestId,
        method,
        params,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(`MCP Error ${data.error.code}: ${data.error.message}`);
    }

    return data.result;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connected;
  }

  /**
   * Subscribe to message events
   */
  onMessage(listener: (message: MCPMessage) => void): void {
    this.messageListeners.push(listener);
  }

  /**
   * Unsubscribe from message events
   */
  offMessage(listener: (message: MCPMessage) => void): void {
    this.messageListeners = this.messageListeners.filter((l) => l !== listener);
  }

  /**
   * Log a message and notify listeners
   */
  private logMessage(message: MCPMessage): void {
    this.messageListeners.forEach((listener) => listener(message));
  }
}

// Export singleton instance
export const mcpClient = new MCPClientWrapper();
