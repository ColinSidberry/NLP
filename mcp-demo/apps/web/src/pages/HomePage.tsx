import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            ChatGPT MCP Demo
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Learn the difference between HTTP and Model Context Protocol
          </p>
          <p className="text-gray-500">
            An interactive educational project for understanding LLM tool integration
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Learn Mode Card */}
          <Link to="/learn">
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-green-500">
              <div className="text-4xl mb-4">📚</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Learn Mode</h2>
              <p className="text-gray-600 mb-4">
                Step-by-step guided tutorial comparing HTTP and MCP. Perfect for understanding the concepts.
              </p>
              <div className="text-sm text-gray-500">
                <div className="mb-1">✓ 2 interactive lessons</div>
                <div className="mb-1">✓ Code examples</div>
                <div>✓ Try it yourself demos</div>
              </div>
              <div className="mt-6 text-green-600 font-semibold">
                Start Learning →
              </div>
            </div>
          </Link>

          {/* Playground Card */}
          <Link to="/playground">
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-500">
              <div className="text-4xl mb-4">🎮</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Playground</h2>
              <p className="text-gray-600 mb-4">
                Free exploration mode. Toggle between HTTP and MCP modes and experiment with tools.
              </p>
              <div className="text-sm text-gray-500">
                <div className="mb-1">✓ HTTP & MCP modes</div>
                <div className="mb-1">✓ Web search tool</div>
                <div>✓ Database query tool</div>
              </div>
              <div className="mt-6 text-blue-600 font-semibold">
                Explore Now →
              </div>
            </div>
          </Link>
        </div>

        {/* Info Section */}
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h3 className="font-semibold text-gray-900 mb-2">What You'll Learn</h3>
          <p className="text-gray-600 text-sm">
            Understand how traditional HTTP communication differs from MCP's stateful,
            tool-enabled protocol. See real JSON-RPC messages and experience the difference firsthand.
          </p>
        </div>
      </div>
    </div>
  );
}
