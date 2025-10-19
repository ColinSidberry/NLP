import { useState } from 'react';

export interface Message {
  id?: number;     // JSON-RPC ID (shared between request/response pairs, optional for notifications)
  from: 'client' | 'server';
  to: 'client' | 'server';
  method?: string; // Only present for requests/notifications
  params?: any;    // Only present for requests/notifications
  result?: any;    // Only present for responses
}

interface SequenceDiagramProps {
  messages: Message[];
  title?: string;
}

const NODE_POSITIONS = {
  client: 0,
  server: 1,
};

const NODE_X_COORDS = [250, 550]; // X coordinates for each node
const ARROW_SPACING = 80; // Vertical space between arrows

export function SequenceDiagram({ messages, title = 'Message Flow' }: SequenceDiagramProps) {
  const [selectedMessageIndex, setSelectedMessageIndex] = useState<number | null>(null);

  const selectedMessage = selectedMessageIndex !== null ? messages[selectedMessageIndex] : null;
  const diagramHeight = Math.max(400, messages.length * ARROW_SPACING + 200);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-600 mt-1">Click a message arrow to inspect its JSON-RPC contents</p>
      </div>

      {/* Main Content: Diagram + Inspector */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Sequence Diagram SVG */}
        <div className="flex-1 overflow-auto bg-white">
          <svg width="800" height={diagramHeight} className="mx-auto">
            {/* Node Headers */}
            <g>
              {/* CLIENT */}
              <rect x={NODE_X_COORDS[0] - 50} y={20} width={100} height={60} rx={8} fill="#10b981" />
              <text x={NODE_X_COORDS[0]} y={50} textAnchor="middle" fill="white" fontSize={14} fontWeight="600">
                CLIENT
              </text>
              <text x={NODE_X_COORDS[0]} y={68} textAnchor="middle" fill="white" fontSize={10}>
                (Inside Host)
              </text>

              {/* SERVER */}
              <rect x={NODE_X_COORDS[1] - 50} y={20} width={100} height={60} rx={8} fill="#a855f7" />
              <text x={NODE_X_COORDS[1]} y={50} textAnchor="middle" fill="white" fontSize={14} fontWeight="600">
                SERVER
              </text>
              <text x={NODE_X_COORDS[1]} y={68} textAnchor="middle" fill="white" fontSize={10}>
                (Tools/Resources)
              </text>
            </g>

            {/* Vertical Lifelines */}
            <line
              x1={NODE_X_COORDS[0]}
              y1={90}
              x2={NODE_X_COORDS[0]}
              y2={diagramHeight - 20}
              stroke="#cbd5e1"
              strokeWidth={2}
              strokeDasharray="5,5"
            />
            <line
              x1={NODE_X_COORDS[1]}
              y1={90}
              x2={NODE_X_COORDS[1]}
              y2={diagramHeight - 20}
              stroke="#cbd5e1"
              strokeWidth={2}
              strokeDasharray="5,5"
            />

            {/* Message Arrows */}
            {messages.map((message, index) => {
              const fromX = NODE_X_COORDS[NODE_POSITIONS[message.from]];
              const toX = NODE_X_COORDS[NODE_POSITIONS[message.to]];
              const y = 120 + index * ARROW_SPACING;
              const isLeftToRight = fromX < toX;
              const isSelected = selectedMessageIndex === index;

              const arrowColor = isSelected ? '#ef4444' : '#64748b';
              const strokeWidth = isSelected ? 3 : 2;

              return (
                <g key={index}>
                  {/* Arrow line */}
                  <line
                    x1={fromX}
                    y1={y}
                    x2={toX}
                    y2={y}
                    stroke={arrowColor}
                    strokeWidth={strokeWidth}
                    className="cursor-pointer hover:stroke-red-500"
                    onClick={() => setSelectedMessageIndex(index)}
                  />

                  {/* Arrow head */}
                  <polygon
                    points={
                      isLeftToRight
                        ? `${toX},${y} ${toX - 8},${y - 5} ${toX - 8},${y + 5}`
                        : `${toX},${y} ${toX + 8},${y - 5} ${toX + 8},${y + 5}`
                    }
                    fill={arrowColor}
                    className="cursor-pointer hover:fill-red-500"
                    onClick={() => setSelectedMessageIndex(index)}
                  />

                  {/* Message label */}
                  <text
                    x={(fromX + toX) / 2}
                    y={y - 8}
                    textAnchor="middle"
                    fontSize={12}
                    fill="#1e293b"
                    fontWeight={isSelected ? '600' : '400'}
                    className="cursor-pointer select-none"
                    onClick={() => setSelectedMessageIndex(index)}
                  >
                    {message.method || (message.id ? `response (id: ${message.id})` : 'notification')}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom: Message Inspector */}
        {selectedMessage && (
          <div className="border-t border-gray-200 bg-white" style={{ height: '300px' }}>
            <div className="px-6 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gray-900">Message Inspector</h4>
                <p className="text-xs text-gray-600 mt-1">
                  {selectedMessage.from.toUpperCase()} → {selectedMessage.to.toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setSelectedMessageIndex(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="overflow-auto px-6 py-4" style={{ height: 'calc(300px - 60px)' }}>
              <div className="space-y-4">
                {/* Show Request if it's a request message */}
                {selectedMessage.method && (
                  <div>
                    <h5 className="text-xs font-semibold text-gray-700 uppercase mb-2">Request</h5>
                    <pre className="text-xs bg-gray-50 p-3 rounded border border-gray-200 overflow-x-auto">
                      {JSON.stringify(
                        {
                          jsonrpc: '2.0',
                          ...(selectedMessage.id !== undefined && { id: selectedMessage.id }),
                          method: selectedMessage.method,
                          ...(selectedMessage.params && { params: selectedMessage.params }),
                        },
                        null,
                        2
                      )}
                    </pre>
                  </div>
                )}

                {/* Show Response if it's a response message */}
                {selectedMessage.result && (
                  <div>
                    <h5 className="text-xs font-semibold text-gray-700 uppercase mb-2">
                      {selectedMessage.method ? 'Response' : 'JSON-RPC Response'}
                    </h5>
                    <pre className="text-xs bg-gray-50 p-3 rounded border border-gray-200 overflow-x-auto">
                      {JSON.stringify(
                        {
                          jsonrpc: '2.0',
                          id: selectedMessage.id,
                          result: selectedMessage.result,
                        },
                        null,
                        2
                      )}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
