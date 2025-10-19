import { useState, useEffect } from 'react';

interface Section {
  id: string;
  title: string;
}

interface TableOfContentsProps {
  sections: Section[];
  onNavigate: (sectionId: string) => void;
}

export function TableOfContents({ sections, onNavigate }: TableOfContentsProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    let hideTimeout: NodeJS.Timeout;

    const handleScroll = () => {
      // Show TOC on scroll
      if (!shouldShow) {
        setShouldShow(true);
        setIsVisible(true);
      } else {
        setIsVisible(true);
      }

      // Clear existing hide timeout
      if (hideTimeout) {
        clearTimeout(hideTimeout);
      }

      // Set new hide timeout (hide after 3 seconds of no scrolling)
      hideTimeout = setTimeout(() => {
        setIsVisible(false);
      }, 3000);
    };

    const scrollContainer = document.querySelector('.lesson-content');
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (scrollContainer) {
        scrollContainer.removeEventListener('scroll', handleScroll);
      }
      if (scrollTimeout) clearTimeout(scrollTimeout);
      if (hideTimeout) clearTimeout(hideTimeout);
    };
  }, [shouldShow]);

  if (!shouldShow || sections.length === 0) {
    return null;
  }

  return (
    <div
      className={`fixed top-24 right-8 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-xs transition-opacity duration-300 z-10 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <h3 className="text-sm font-bold text-gray-900 mb-3">On This Page</h3>
      <ul className="space-y-2">
        {sections.map((section) => (
          <li key={section.id}>
            <button
              onClick={() => {
                onNavigate(section.id);
                setIsVisible(false);
              }}
              className="text-sm text-gray-600 hover:text-blue-600 text-left w-full transition-colors"
            >
              {section.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Utility function to extract sections from markdown text
export function extractSections(markdown: string): Section[] {
  const sections: Section[] = [];

  // Match bold text that represents section headers (e.g., **What is HTTP?**)
  const headerRegex = /\*\*([^*]+?)\*\*/g;
  let match;

  while ((match = headerRegex.exec(markdown)) !== null) {
    const title = match[1].trim();
    // Only include headers that look like section titles (not inline bold)
    // Typically section headers end with : or ? or are standalone
    if (title.endsWith(':') || title.endsWith('?') || title.length > 15) {
      const id = title.toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '-');

      sections.push({ id, title });
    }
  }

  return sections;
}
