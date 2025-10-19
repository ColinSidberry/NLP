import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StepContent } from '../components/learn/StepContent';
import { InteractiveDemo } from '../components/learn/InteractiveDemo';
import { lessons } from '../content/lessons';

export function LearnPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const currentLesson = lessons[currentStep];

  const goToNext = () => {
    if (currentStep < lessons.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const goToPrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Learn MCP</h1>
          <p className="text-sm text-gray-400">Understanding HTTP vs Model Context Protocol</p>
        </div>
        <Link
          to="/playground"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
        >
          Go to Playground →
        </Link>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Lesson Content */}
        <div className="w-1/2 flex flex-col">
          <StepContent lesson={currentLesson} totalLessons={lessons.length} />

          {/* Navigation */}
          <div className="border-t border-gray-300 bg-white px-8 py-4 flex items-center justify-between">
            <button
              onClick={goToPrevious}
              disabled={currentStep === 0}
              className="px-6 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              ← Previous
            </button>

            <div className="text-sm text-gray-600">
              Step {currentStep + 1} of {lessons.length}
            </div>

            <button
              onClick={goToNext}
              disabled={currentStep === lessons.length - 1}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>

        {/* Right Panel - Interactive Demo */}
        <div className="w-1/2">
          <InteractiveDemo lessonId={currentLesson.id} />
        </div>
      </div>
    </div>
  );
}
