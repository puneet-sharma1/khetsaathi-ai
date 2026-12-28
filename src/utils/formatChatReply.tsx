import React from 'react';

function renderBoldInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[#102D1C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      const inner = part.slice(1, -1);
      if (inner.trim().endsWith(':')) {
        return (
          <strong key={i} className="font-semibold text-[#102D1C]">
            {inner}
          </strong>
        );
      }
      return (
        <em key={i} className="italic">
          {inner}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

/**
 * Pure-JSX markdown formatter for AI advisor replies (no dangerouslySetInnerHTML).
 * Safely renders **bold** / *label:* headings and "- " or "* " bullet lists.
 */
export function renderFormattedReply(content: string): React.ReactNode {
  const normalized = content
    .replace(/(\*\*[^*\n]+:\*\*)\s*\*(\s+)/g, '$1\n* ')
    .replace(/(\*\*[^*\n]+:\*\*)\*/g, '$1\n* ');
  const lines = normalized.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 space-y-1.5 my-2">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderBoldInline(item.trim())}</li>
          ))}
        </ul>,
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(`l-${idx}`);
      return;
    }
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      listItems.push(trimmed.slice(2));
      return;
    }
    flushList(`l-${idx}`);
    blocks.push(
      <p key={`p-${idx}`} className={blocks.length > 0 ? 'mt-2' : ''}>
        {renderBoldInline(trimmed)}
      </p>,
    );
  });

  flushList('end');
  return <div className="space-y-1">{blocks}</div>;
}
