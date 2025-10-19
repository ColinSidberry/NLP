import { useState } from 'react';

interface Stage {
  id: number;
  title: string;
  description: string;
  content: string;
  animation?: 'user-active' | 'llm-receiving' | 'llm-processing' | 'code-active' | 'api-request' | 'api-response' | 'llm-final';
}

const stages: Stage[] = [
  {
    id: 1,
    title: 'User Asks Question',
    description: 'A person sends a message to the LLM',
    content: `User: "What's the weather in Boston?"

To answer this, you'll need to call an
external weather API on behalf of the LLM.`,
    animation: 'user-active',
  },
  {
    id: 2,
    title: 'Describe API to LLM',
    description: 'Developer provides function schema to OpenAI',
    content: `You tell OpenAI about your weather API:

{
  "name": "get_weather",
  "description": "Get current weather for a city",
  "parameters": {
    "type": "object",
    "properties": {
      "city": {
        "type": "string",
        "description": "City name"
      }
    },
    "required": ["city"]
  }
}

The LLM now knows this function exists.`,
    animation: 'llm-receiving',
  },
  {
    id: 3,
    title: 'LLM Generates Function Call',
    description: 'LLM decides to call the function with parameters',
    content: `LLM analyzes the question and generates:

{
  "name": "get_weather",
  "arguments": {
    "city": "Boston"
  }
}

The LLM doesn't execute this - it just
tells YOU to call it.`,
    animation: 'llm-processing',
  },
  {
    id: 4,
    title: 'Your Code Intercepts',
    description: 'Your application receives the function call instruction',
    content: `Your code receives the LLM's response:

function_call = {
  name: "get_weather",
  arguments: { city: "Boston" }
}

Now YOUR code must execute the actual
HTTP request to the weather API.`,
    animation: 'code-active',
  },
  {
    id: 5,
    title: 'HTTP Request to API',
    description: 'Your code makes an HTTP request to the external API',
    content: `Your code executes:

POST https://weather-api.com/current
{
  "city": "Boston"
}

This is a separate HTTP call that you
manage entirely.`,
    animation: 'api-request',
  },
  {
    id: 6,
    title: 'API Responds',
    description: 'External API returns the weather data',
    content: `The weather API responds:

{
  "city": "Boston",
  "temperature": 72,
  "condition": "sunny",
  "humidity": 65
}

Your code receives this data.`,
    animation: 'api-response',
  },
  {
    id: 7,
    title: 'Send Result to LLM',
    description: 'You send the API result back to OpenAI in a NEW request',
    content: `You make another HTTP request to OpenAI:

POST https://api.openai.com/v1/chat/completions
{
  "messages": [
    { "role": "user", "content": "What's the weather..." },
    { "role": "assistant", "function_call": {...} },
    { "role": "function", "name": "get_weather",
      "content": "{"temp": 72, "condition": "sunny"}" }
  ]
}

The LLM can now formulate a natural response.`,
    animation: 'llm-final',
  },
];

export function FunctionCallingDemo() {
  const [currentStage, setCurrentStage] = useState(0);
  const stage = stages[currentStage];

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Stage Controls */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          OpenAI Function Calling Workflow
        </h3>
        <div className="flex gap-2 flex-wrap">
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
      <div className="flex-1 flex flex-col items-center justify-start px-8 py-8 overflow-auto">
        {/* Fixed Nodes Container - 3 nodes in a triangle */}
        <div className="relative w-full max-w-4xl h-64 mb-8 flex-shrink-0">
          {/* LLM (Top Center) */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 flex flex-col items-center">
            <div
              className={`w-24 h-24 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg transition-all duration-300 ${
                stage.animation === 'llm-receiving' || stage.animation === 'llm-final'
                  ? 'scale-110 ring-4 ring-green-300'
                  : stage.animation === 'llm-processing'
                  ? 'scale-110 ring-4 ring-green-300 llm-processing-pulse'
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
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-gray-700">LLM (OpenAI)</p>
          </div>

          {/* Your Code (Bottom Left) */}
          <div className="absolute left-8 bottom-0 flex flex-col items-center">
            <div
              className={`w-24 h-24 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg transition-all duration-300 ${
                stage.animation === 'user-active' || stage.animation === 'code-active'
                  ? 'scale-110 ring-4 ring-orange-300'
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
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-gray-700">Your Code</p>
          </div>

          {/* External API (Bottom Right) */}
          <div className="absolute right-8 bottom-0 flex flex-col items-center">
            <div
              className={`w-24 h-24 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg transition-all duration-300 ${
                stage.animation === 'api-response'
                  ? 'scale-110 ring-4 ring-purple-300'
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
                  d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                />
              </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-gray-700">Weather API</p>
          </div>

          {/* Connection Lines */}
          {/* LLM to Your Code */}
          <div className="absolute left-1/2 top-24 w-1 h-32 -ml-0.5 origin-top -rotate-45">
            <div className="w-full h-full bg-gray-200 relative overflow-hidden">
              {stage.animation === 'llm-processing' && (
                <div className="w-full h-full bg-green-500 arrow-slide-down"></div>
              )}
            </div>
          </div>

          {/* Your Code to API */}
          <div className="absolute left-32 bottom-12 w-64 h-1 bg-gray-200 relative overflow-hidden">
            {stage.animation === 'api-request' && (
              <div className="w-full h-full bg-orange-500 arrow-slide-right"></div>
            )}
            {stage.animation === 'api-response' && (
              <div className="w-full h-full bg-purple-500 arrow-slide-left"></div>
            )}
          </div>

          {/* Your Code back to LLM (for final stage) */}
          <div className="absolute right-1/2 top-24 w-1 h-32 -mr-0.5 origin-top rotate-45">
            <div className="w-full h-full bg-gray-200 relative overflow-hidden">
              {stage.animation === 'llm-final' && (
                <div className="w-full h-full bg-orange-500 arrow-slide-down"></div>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="w-full max-w-2xl flex-shrink-0 space-y-6">
          {/* Problem Callout */}
          {currentStage >= 4 && (
            <div className="px-6 py-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
              <p className="text-yellow-900 font-semibold">
                ⚠️ Notice: Multiple disconnected HTTP requests required
              </p>
              <ul className="mt-2 text-sm text-yellow-800 space-y-1">
                <li>• Request 1: User message → LLM</li>
                <li>• Request 2: Your code → Weather API</li>
                <li>• Request 3: Function result → LLM</li>
              </ul>
            </div>
          )}

          {/* Stage Info Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200">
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
          <div className="flex gap-4">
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

        @keyframes slideDown {
          from {
            transform: translateY(-100%);
          }
          to {
            transform: translateY(100%);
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

        .arrow-slide-down {
          animation: slideDown 1.5s ease-in-out infinite;
        }

        .llm-processing-pulse {
          animation: pulseRing 1s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
