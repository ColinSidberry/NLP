import { useMemo } from 'react';
import { Lesson } from '../../content/lessons';
import { CodeBlock } from './CodeBlock';
import { MarkdownText } from './MarkdownText';
import { TableOfContents, extractSections } from './TableOfContents';

interface StepContentProps {
  lesson: Lesson;
  totalLessons: number;
}

export function StepContent({ lesson, totalLessons }: StepContentProps) {
  const sections = useMemo(() => extractSections(lesson.explanation), [lesson.explanation]);

  const handleNavigate = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    const container = document.querySelector('.lesson-content');
    if (element && container) {
      const containerTop = container.getBoundingClientRect().top;
      const elementTop = element.getBoundingClientRect().top;
      const offset = elementTop - containerTop - 32; // 32px offset for spacing

      container.scrollTo({
        top: container.scrollTop + offset,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-white lesson-content">
      {/* <TableOfContents sections={sections} onNavigate={handleNavigate} /> */}
      <div className="max-w-3xl mx-auto p-8">
        {/* Header */}
        <div className="mb-6">
          <div className="text-sm text-blue-600 font-semibold mb-2">
            Step {lesson.id} of {totalLessons}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {lesson.title}
          </h1>
          <p className="text-lg text-gray-600">{lesson.description}</p>
        </div>

        {/* Explanation */}
        <div className="prose prose-lg max-w-none mb-6">
          <MarkdownText text={lesson.explanation} />
        </div>

        {/* Code Example */}
        {lesson.code && (
          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">Code Example</h3>
            <CodeBlock code={lesson.code} language={lesson.codeLanguage} />
          </div>
        )}

        {/* Key Point */}
        <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6">
          <div className="flex items-start">
            <div className="text-2xl mr-3">💡</div>
            <div>
              <div className="font-semibold text-gray-900 mb-1">Key Point</div>
              <div className="text-gray-700">{lesson.keyPoint}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
