import { ChatInterface2 } from '../chat/ChatInterface2';
import { HTTPDemo } from './HTTPDemo';
import { FunctionCallingDemo } from './FunctionCallingDemo';
import { SequenceDiagram, Message } from './SequenceDiagram';

interface InteractiveDemoProps {
  lessonId?: number;
}

// Sample messages for Step 3: MCP 3-step Handshake
const sampleMessages: Message[] = [
  // Step 1: Client sends initialize request
  {
    id: 1,
    from: 'client',
    to: 'server',
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {
        roots: { listChanged: true },
        sampling: {}
      },
      clientInfo: { name: 'example-client', version: '1.0.0' }
    },
    result: undefined
  },
  // Step 2: Server responds with capabilities
  {
    id: 1, // Same ID as request - this is the response
    from: 'server',
    to: 'client',
    method: undefined,
    params: undefined,
    result: {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: { listChanged: true },
        resources: { subscribe: true, listChanged: true },
        prompts: { listChanged: true },
        logging: {}
      },
      serverInfo: { name: 'example-server', version: '1.0.0' }
    }
  },
  // Step 3: Client sends initialized notification (no ID, it's a notification)
  {
    from: 'client',
    to: 'server',
    method: 'notifications/initialized',
    params: {},
    result: undefined
  }
];

// Messages for Step 4: Tool Discovery (tools/list)
const toolDiscoveryMessages: Message[] = [
  // Client requests list of available tools
  {
    id: 2,
    from: 'client',
    to: 'server',
    method: 'tools/list',
    params: {},
    result: undefined
  },
  // Server responds with tool definitions
  {
    id: 2, // Same ID as request
    from: 'server',
    to: 'client',
    method: undefined,
    params: undefined,
    result: {
      tools: [
        {
          name: 'web_search',
          description: 'Search the web for information',
          inputSchema: {
            type: 'object',
            properties: {
              query: { type: 'string', description: 'The search query' }
            },
            required: ['query']
          }
        },
        {
          name: 'read_file',
          description: 'Read contents of a file',
          inputSchema: {
            type: 'object',
            properties: {
              path: { type: 'string', description: 'File path to read' }
            },
            required: ['path']
          }
        }
      ]
    }
  }
];

export function InteractiveDemo({ lessonId = 1 }: InteractiveDemoProps) {
  // Show appropriate demo based on lesson
  if (lessonId === 1) {
    return <HTTPDemo />;
  }

  if (lessonId === 2) {
    return <FunctionCallingDemo />;
  }

  if (lessonId === 3) {
    return <SequenceDiagram messages={sampleMessages} title="MCP Handshake" />;
  }

  if (lessonId === 4) {
    return <SequenceDiagram messages={toolDiscoveryMessages} title="Tool Discovery (tools/list)" />;
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 border-l border-gray-300">
      <div className="flex-1 overflow-hidden">
        <ChatInterface2 />
      </div>
    </div>
  );
}
