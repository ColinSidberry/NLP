import { useState } from 'react';

interface Stage {
  id: number;
  title: string;
  description: string;
  content: string;
  animation?: 'client-active' | 'request-sending' | 'server-active' | 'server-processing' | 'response-sending' | 'connection-closed';
}

const stages: Stage[] = [
  {
    id: 1,
    title: 'Request Created',
    description: 'Client creates an HTTP request with verb, headers, and body',
    content: `POST /api/chat HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "message": "What is the capital of France?"
}`,
    animation: 'client-active',
  },
  {
    id: 2,
    title: 'Request Sent',
    description: 'Request is transmitted over the network to the server',
    content: `→ Sending request over HTTP...

The client opens a connection and sends the request data.`,
    animation: 'request-sending',
  },
  {
    id: 3,
    title: 'Server Receives',
    description: 'Server receives and parses the HTTP request',
    content: `✓ Server received request

The server expects:
- HTTP method (POST)
- Headers (Content-Type, etc.)
- Request body (JSON)

Because HTTP is a standard protocol, the server
knows exactly what to expect.`,
    animation: 'server-active',
  },
  {
    id: 4,
    title: 'Server Processes',
    description: 'Server processes the request and generates a response',
    content: `⚙️ Processing request...

Server logic:
1. Parse the message
2. Generate response
3. Format as JSON`,
    animation: 'server-processing',
  },
  {
    id: 5,
    title: 'Response Sent',
    description: 'Server sends the response back to the client',
    content: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "reply": "The capital of France is Paris."
}

← Sending response back...`,
    animation: 'response-sending',
  },
  {
    id: 6,
    title: 'Connection Closes',
    description: 'The HTTP connection is closed (stateless)',
    content: `❌ Connection closed

This is the key characteristic of HTTP:
- Each request opens a new connection
- Connection closes after response
- Server has no memory of this request
- Next request starts from scratch

This is called "stateless" behavior.`,
    animation: 'connection-closed',
  },
];

export function HTTPDemo() {
  const [currentStage, setCurrentStage] = useState(0);
  const stage = stages[currentStage];

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Stage Controls */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          HTTP Request-Response Cycle
        </h3>
        <div className="flex gap-2">
          {stages.map((s, index) => (
            <button
              key={s.id}
              onClick={() => setCurrentStage(index)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentStage === index
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Diagram */}
      <div className="flex-1 flex flex-col items-center justify-start px-8 py-12 overflow-auto">
        {/* Nodes Container - Fixed positions */}
        <div className="relative w-full max-w-3xl h-32 mb-8">
          {/* Client (Left) */}
          <div className="absolute left-0 top-0 flex flex-col items-center">
            <div
              className={`w-24 h-24 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg transition-all duration-300 ${
                stage.animation === 'client-active'
                  ? 'scale-110 ring-4 ring-blue-300'
                  : ''
              }`}
            >
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-gray-700">Client</p>
          </div>

          {/* Connection Line */}
          <div className="absolute left-24 right-24 top-12 flex items-center">
            <div className="w-full h-1 bg-gray-200 relative overflow-hidden">
              {/* Animated Request Arrow */}
              {stage.animation === 'request-sending' && (
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full h-full bg-blue-500 arrow-slide-right"></div>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-l-12 border-l-blue-500"></div>
                </div>
              )}

              {/* Animated Response Arrow */}
              {stage.animation === 'response-sending' && (
                <div className="absolute inset-0 flex items-center">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-12 border-r-purple-500"></div>
                  <div className="w-full h-full bg-purple-500 arrow-slide-left"></div>
                </div>
              )}

              {/* Disconnected State */}
              {stage.animation === 'connection-closed' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-red-600 font-bold text-xl">✕</div>
                </div>
              )}
            </div>
          </div>

          {/* Server (Right) */}
          <div className="absolute right-0 top-0 flex flex-col items-center">
            <div
              className={`w-24 h-24 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg transition-all duration-300 ${
                stage.animation === 'server-active'
                  ? 'scale-110 ring-4 ring-purple-300'
                  : stage.animation === 'server-processing'
                  ? 'scale-110 ring-4 ring-purple-300 server-processing-pulse'
                  : ''
              }`}
            >
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
                />
              </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-gray-700">Server</p>
          </div>
        </div>

        {/* Connection Status Banner */}
        {stage.animation === 'connection-closed' && (
          <div className="mb-6 px-6 py-3 bg-red-50 border-2 border-red-300 rounded-lg text-red-800 font-semibold animate-pulse">
            ❌ Connection Closed - Server has no memory of this request
          </div>
        )}

        {/* Stage Info Card */}
        <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <h4 className="text-xl font-bold text-gray-900">{stage.title}</h4>
            <p className="mt-1 text-sm text-gray-600">{stage.description}</p>
          </div>
          <div className="px-6 py-4">
            <pre className="text-sm text-gray-800 font-mono whitespace-pre-wrap leading-relaxed">
              {stage.content}
            </pre>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex gap-4">
          <button
            onClick={() => setCurrentStage(Math.max(0, currentStage - 1))}
            disabled={currentStage === 0}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ← Previous Stage
          </button>
          <button
            onClick={() =>
              setCurrentStage(Math.min(stages.length - 1, currentStage + 1))
            }
            disabled={currentStage === stages.length - 1}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next Stage →
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideRight {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(100%);
          }
        }

        @keyframes slideLeft {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(-100%);
          }
        }

        @keyframes pulseRing {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .arrow-slide-right {
          animation: slideRight 1.5s ease-in-out infinite;
        }

        .arrow-slide-left {
          animation: slideLeft 1.5s ease-in-out infinite;
        }

        .server-processing-pulse {
          animation: pulseRing 1s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
