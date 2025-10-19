import { Link } from 'react-router-dom';
import { ChatInterface2 } from '../components/chat/ChatInterface2';

export function PlaygroundPage() {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header with Learn Mode Link */}
      <div className="bg-gray-900 text-white px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">Playground</h1>
          <span className="text-sm text-gray-400">Free exploration mode</span>
        </div>
        <Link
          to="/learn"
          className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors"
        >
          ← Learn Mode
        </Link>
      </div>

      {/* Chat Interface */}
      <div className="flex-1 overflow-hidden">
        <ChatInterface2 />
      </div>
    </div>
  );
}
