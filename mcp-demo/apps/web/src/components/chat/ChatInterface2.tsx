import { useState, useRef, useEffect } from 'react';
import { MessageBubble } from './MessageBubble';
import { InputBox } from './InputBox';
import { MessageViewer } from '../visualization/MessageViewer';
import { httpClient, Message } from '../../lib/http/HTTPClient';
import { mcpClient } from '../../lib/mcp/MCPClient';
import { useAppStore } from '../../lib/store/useAppStore';

export function ChatInterface2() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mcpConnected, setMcpConnected] = useState(false);
  const [availableTools, setAvailableTools] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { mode, setMode, mcpMessages, addMCPMessage, clearMCPMessages } = useAppStore();

  // Setup MCP message listener
  useEffect(() => {
    const messageListener = (message: any) => {
      addMCPMessage(message);
    };

    mcpClient.onMessage(messageListener);

    return () => {
      mcpClient.offMessage(messageListener);
    };
  }, [addMCPMessage]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle mode change
  const handleModeChange = async (newMode: 'http' | 'mcp') => {
    if (newMode === mode) return;

    setMode(newMode);
    clearMCPMessages();

    if (newMode === 'mcp') {
      // Always try to connect when switching to MCP mode
      try {
        if (!mcpClient.isConnected()) {
          await mcpClient.connect();
        }
        const tools = await mcpClient.listTools();
        setAvailableTools(tools.map((t) => t.name));
        setMcpConnected(true);
      } catch (error) {
        console.error('Failed to connect to MCP:', error);
        alert('Failed to connect to MCP server. Make sure it is running on http://localhost:3000');
        setMode('http');
        setMcpConnected(false);
      }
    } else {
      // Switching to HTTP mode
      setMcpConnected(false);
    }
  };

  const handleSendMessage = async (userMessage: string) => {
    const userMsg: Message = { role: 'user', content: userMessage };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      let response: string;

      if (mode === 'http') {
        // HTTP mode - traditional stateless API
        response = await httpClient.sendMessage(userMessage);
      } else {
        // MCP mode - use tools if appropriate
        response = await handleMCPMessage(userMessage);
      }

      const assistantMsg: Message = { role: 'assistant', content: response };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: Message = {
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMCPMessage = async (userMessage: string): Promise<string> => {
    const lowerMessage = userMessage.toLowerCase();

    // Detect if user wants to search
    if (lowerMessage.includes('search')) {
      const query = extractQuery(userMessage, 'search');
      const result = await mcpClient.callTool('web_search', { query });
      return result;
    }

    // Detect if user wants to query database
    if (lowerMessage.includes('database') || lowerMessage.includes('query')) {
      const query = extractQuery(userMessage, 'database');
      const result = await mcpClient.callTool('database_query', { query });
      return result;
    }

    // General response
    return `I'm connected via MCP! I have access to these tools:\n\n${availableTools.map((t) => `- ${t}`).join('\n')}\n\nYou can ask me to:\n- "Search for [topic]"\n- "Query the database for [data]"`;
  };

  const extractQuery = (message: string, type: string): string => {
    // Simple extraction - in a real app, this would use NLP
    const lowerMessage = message.toLowerCase();

    if (type === 'search') {
      const match = lowerMessage.match(/search (?:for |about )?(.+)/);
      return match ? match[1] : message;
    }

    if (type === 'database') {
      const match = lowerMessage.match(/(?:database|query) (?:for |about )?(.+)/);
      return match ? match[1] : 'SELECT * FROM users';
    }

    return message;
  };

  const handleClearChat = () => {
    setMessages([]);
    httpClient.clearHistory();
    clearMCPMessages();
  };

  return (
    <div className="flex h-full bg-gray-50">
      {/* Left Panel - Chat */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Header */}
        <div className="bg-white border-b border-gray-300 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">ChatGPT MCP Demo</h1>
              <p className="text-sm text-gray-600">
                {mode === 'http' ? 'HTTP Mode - Stateless' : 'MCP Mode - Stateful with Tools'}
              </p>
            </div>
            <div className="flex gap-2">
              {/* Mode Toggle */}
              <div className="flex bg-gray-200 rounded-lg p-1">
                <button
                  onClick={() => handleModeChange('http')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    mode === 'http'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  HTTP
                </button>
                <button
                  onClick={() => handleModeChange('mcp')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    mode === 'mcp'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  MCP
                </button>
              </div>
              <button
                onClick={handleClearChat}
                className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Connection Status */}
          {mode === 'mcp' && (
            <div className="mt-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full ${
                  mcpConnected
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${mcpConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                {mcpConnected ? 'Connected to MCP Server' : 'Not Connected'}
              </span>
              {mcpConnected && availableTools.length > 0 && (
                <span className="ml-2 text-gray-600">
                  Tools: {availableTools.join(', ')}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <div className="text-4xl mb-2">💬</div>
                <p className="text-lg font-semibold mb-1">
                  {mode === 'http' ? 'HTTP Mode' : 'MCP Mode'}
                </p>
                <p className="text-sm">Send a message to start chatting</p>
                {mode === 'mcp' && (
                  <p className="text-xs mt-2 text-gray-400">
                    Try: "Search for MCP protocol" or "Query the database for users"
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <MessageBubble key={index} message={message} />
              ))}
              {isLoading && (
                <div className="flex justify-start mb-4">
                  <div className="bg-gray-200 text-gray-900 rounded-lg px-4 py-2">
                    <div className="text-xs font-semibold mb-1 opacity-75">🤖 ChatGPT</div>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <InputBox onSendMessage={handleSendMessage} disabled={isLoading} />
      </div>

      {/* Right Panel - Message Viewer (only in MCP mode) */}
      {mode === 'mcp' && (
        <div className="w-96 border-l border-gray-300">
          <MessageViewer messages={mcpMessages} />
        </div>
      )}
    </div>
  );
}
