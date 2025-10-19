import { MCPMessage } from '../../lib/mcp/MCPClient';

interface MessageViewerProps {
  messages: MCPMessage[];
}

export function MessageViewer({ messages }: MessageViewerProps) {
  return (
    <div className="h-full flex flex-col bg-gray-900 text-gray-100">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold">Message Flow</h2>
        <p className="text-sm text-gray-400">JSON-RPC Messages</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <div className="text-3xl mb-2">📡</div>
            <p>No messages yet</p>
            <p className="text-xs mt-1">
              MCP messages will appear here
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <MessageCard key={index} message={message} />
          ))
        )}
      </div>
    </div>
  );
}

function MessageCard({ message }: { message: MCPMessage }) {
  const isClientToServer = message.direction === 'client->server';
  const timeStr = message.timestamp.toLocaleTimeString();

  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden">
      {/* Header */}
      <div
        className={`px-3 py-2 text-sm font-semibold ${
          isClientToServer ? 'bg-blue-900/50' : 'bg-green-900/50'
        }`}
      >
        <div className="flex items-center justify-between">
          <span>
            {isClientToServer ? '➡️ Client → Server' : '⬅️ Server → Client'}
          </span>
          <span className="text-xs text-gray-400">{timeStr}</span>
        </div>
        <div className="text-xs text-gray-300 mt-1">
          Method: <code>{message.method}</code>
        </div>
      </div>

      {/* Body */}
      <div className="p-3 bg-gray-800">
        <pre className="text-xs overflow-x-auto">
          <code className="text-gray-300">
            {JSON.stringify(
              {
                method: message.method,
                ...(message.params && { params: message.params }),
                ...(message.result && { result: message.result }),
              },
              null,
              2
            )}
          </code>
        </pre>
      </div>
    </div>
  );
}
