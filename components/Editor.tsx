
import React, { useRef, useCallback, useEffect } from 'react';
import type { SelectionRange, Suggestion } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface EditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onSelectionChange: (selection: SelectionRange | null) => void;
  isLoading: boolean;
  suggestions: Suggestion[];
}

const getSelectionCoordinates = (element: HTMLTextAreaElement) => {
    const { selectionStart, selectionEnd } = element;
    if (selectionStart === selectionEnd) {
        return null;
    }
    
    // Create a temporary div to measure text
    const div = document.createElement('div');
    div.textContent = element.value.substring(0, selectionStart);
    div.style.whiteSpace = 'pre-wrap';
    div.style.visibility = 'hidden';
    div.style.position = 'absolute';
    div.style.font = window.getComputedStyle(element).font;
    div.style.width = element.clientWidth + 'px';
    document.body.appendChild(div);

    const span = document.createElement('span');
    span.textContent = element.value.substring(selectionStart, selectionEnd);
    div.appendChild(span);
    
    const rect = element.getBoundingClientRect();
    const spanRect = span.getBoundingClientRect();

    document.body.removeChild(div);

    return {
        top: spanRect.top - rect.top + element.offsetTop,
        left: spanRect.left - rect.left + element.offsetLeft,
        width: spanRect.width,
        height: spanRect.height
    };
};


export const Editor: React.FC<EditorProps> = ({ content, onContentChange, onSelectionChange, isLoading, suggestions }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSelect = useCallback(() => {
    if (textareaRef.current) {
      const { selectionStart, selectionEnd } = textareaRef.current;
      if (selectionStart !== selectionEnd) {
        const coords = getSelectionCoordinates(textareaRef.current);
        if (coords) {
          onSelectionChange({ start: selectionStart, end: selectionEnd, ...coords });
        }
      } else {
        onSelectionChange(null);
      }
    }
  }, [onSelectionChange]);
  
  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [content]);

  const highlightedContent = React.useMemo(() => {
      let result: (string | React.ReactNode)[] = [content];
      suggestions.forEach((suggestion, i) => {
          const newResult: (string | React.ReactNode)[] = [];
          result.forEach(part => {
              if (typeof part === 'string') {
                  const splitParts = part.split(suggestion.originalText);
                  splitParts.forEach((text, j) => {
                      newResult.push(text);
                      if (j < splitParts.length - 1) {
                           newResult.push(
                            <span key={`${i}-${j}`} className="bg-yellow-500/10 border-b-2 border-yellow-500/40 rounded-sm">
                                {suggestion.originalText}
                            </span>
                        );
                      }
                  });
              } else {
                  newResult.push(part);
              }
          });
          result = newResult;
      });
      return result.filter(part => part !== "");
  }, [content, suggestions]);
  
  return (
    <div className="max-w-3xl mx-auto relative">
       {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-950/50 z-10">
          <div className="flex flex-col items-center">
            <LoadingSpinner />
            <p className="text-gray-400 mt-2">Brewing magic...</p>
          </div>
        </div>
      )}
      <div className="relative">
          <textarea
            id="main-editor"
            ref={textareaRef}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            onSelect={handleSelect}
            className="w-full h-auto min-h-[60vh] bg-transparent text-gray-300 text-lg leading-relaxed focus:outline-none resize-none overflow-hidden p-2"
            placeholder="Your story begins here..."
            style={{caretColor: '#8257e5'}}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 w-full h-auto min-h-[60vh] text-lg leading-relaxed pointer-events-none p-2 whitespace-pre-wrap overflow-hidden"
            >
            {highlightedContent}
         </div>
      </div>
    </div>
  );
};
