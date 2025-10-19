interface MarkdownTextProps {
  text: string;
}

export function MarkdownText({ text }: MarkdownTextProps) {
  // Simple markdown parser for basic formatting
  const parseMarkdown = (content: string) => {
    const parts: React.ReactNode[] = [];
    const lines = content.split('\n');

    lines.forEach((line, lineIndex) => {
      // Handle headers
      if (line.startsWith('**') && line.endsWith('**') && !line.includes(':**')) {
        const headerText = line.replace(/\*\*/g, '');
        const headerId = headerText.toLowerCase()
          .replace(/[^a-z0-9\s]/g, '')
          .replace(/\s+/g, '-');
        parts.push(
          <h3
            key={`h-${lineIndex}`}
            id={headerId}
            className="text-xl font-bold text-gray-900 mt-6 mb-3 scroll-mt-8"
          >
            {headerText}
          </h3>
        );
        return;
      }

      // Parse inline formatting in the line
      const segments: React.ReactNode[] = [];
      let currentText = line;
      let segmentIndex = 0;

      // Replace **bold**
      const boldRegex = /\*\*([^*]+)\*\*/g;
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(currentText)) !== null) {
        // Add text before the match
        if (match.index > lastIndex) {
          segments.push(
            <span key={`seg-${lineIndex}-${segmentIndex++}`}>
              {currentText.substring(lastIndex, match.index)}
            </span>
          );
        }

        // Add bold text
        segments.push(
          <strong key={`seg-${lineIndex}-${segmentIndex++}`} className="font-bold">
            {match[1]}
          </strong>
        );

        lastIndex = match.index + match[0].length;
      }

      // Add remaining text
      if (lastIndex < currentText.length) {
        segments.push(
          <span key={`seg-${lineIndex}-${segmentIndex++}`}>
            {currentText.substring(lastIndex)}
          </span>
        );
      }

      // Add the line with a line break
      if (segments.length > 0) {
        parts.push(
          <div key={`line-${lineIndex}`} className="mb-2">
            {segments}
          </div>
        );
      } else if (line.trim() === '') {
        // Empty line - add spacing
        parts.push(<div key={`line-${lineIndex}`} className="h-2" />);
      } else {
        // Regular line
        parts.push(
          <div key={`line-${lineIndex}`} className="mb-2">
            {line}
          </div>
        );
      }
    });

    return parts;
  };

  return <div className="text-gray-800 leading-relaxed">{parseMarkdown(text)}</div>;
}
