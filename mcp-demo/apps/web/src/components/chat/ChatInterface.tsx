import { useState, useRef, useEffect } from 'react';
import { MessageBubble } from './MessageBubble';
import { InputBox } from './InputBox';
import { httpClient, Message } from '../../lib/http/HTTPClient';

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (userMessage: string) => {
    // Add user message to UI
    const userMsg: Message = { role: 'user', content: userMessage };
    setMessages((prev) => [...prev, userMsg]);

    // Show loading state
    setIsLoading(true);

    try {
      // Simulate HTTP request (connection opens, request sent, response received, connection closes)
      const response = await httpClient.sendMessage(userMessage);

      // Add assistant response to UI
      const assistantMsg: Message = { role: 'assistant', content: response };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: Message = {
        role: 'assistant',
        content: 'Sorry, there was an error processing your message.'
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    httpClient.clearHistory();
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-300 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">ChatGPT MCP Demo</h1>
          <p className="text-sm text-gray-600">HTTP Mode - Stateless Connection</p>
        </div>
        <button
          onClick={handleClearChat}
          className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Clear Chat
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-2">💬</div>
              <p className="text-lg font-semibold mb-1">Welcome to HTTP Mode</p>
              <p className="text-sm">Send a message to start chatting</p>
              <p className="text-xs mt-2 text-gray-400">
                Each message creates a new HTTP request
              </p>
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
  );
}
