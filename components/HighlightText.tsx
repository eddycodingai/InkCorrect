
import React from 'react';
import { ErrorItem } from '../types';

interface HighlightTextProps {
  text: string;
  errors: ErrorItem[];
  selectedErrorId: number | null;
  onSelectError: (index: number) => void;
}

const HighlightText: React.FC<HighlightTextProps> = ({ text, errors, selectedErrorId, onSelectError }) => {
  // Sort errors by startIndex to handle overlapping or sequential rendering
  const sortedErrors = [...errors].sort((a, b) => a.startIndex - b.startIndex);

  let lastIndex = 0;
  const parts: React.ReactNode[] = [];

  sortedErrors.forEach((error, idx) => {
    // Add text before the error
    if (error.startIndex > lastIndex) {
      parts.push(text.substring(lastIndex, error.startIndex));
    }

    // Add highlighted error
    const isSelected = selectedErrorId === idx;
    const highlightClass = isSelected 
      ? 'bg-red-200 border-b-2 border-red-500 text-red-900' 
      : 'bg-yellow-100 border-b-2 border-yellow-400 cursor-pointer hover:bg-yellow-200 transition-colors';

    parts.push(
      <span
        key={idx}
        onClick={() => onSelectError(idx)}
        className={`px-0.5 rounded-sm inline-block ${highlightClass}`}
        title={error.explanation}
      >
        {text.substring(error.startIndex, error.endIndex)}
      </span>
    );

    lastIndex = error.endIndex;
  });

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return (
    <div className="whitespace-pre-wrap leading-relaxed text-lg text-slate-700 min-h-[150px]">
      {parts.length > 0 ? parts : <span className="text-slate-400 italic">No text analyzed yet.</span>}
    </div>
  );
};

export default HighlightText;
