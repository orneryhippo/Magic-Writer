
import React, { useState, useEffect, useRef } from 'react';
import type { AiTool, SelectionRange } from '../types';
import { PaperPlaneIcon, SparklesIcon, ShortenIcon, ExpandIcon, CustomIcon } from './icons';

interface AiToolbarProps {
  selection: SelectionRange;
  onIterate: (tool: AiTool, customInstruction?: string) => void;
  textareaId: string;
}

const TOOL_OPTIONS: { id: AiTool; label: string; icon: React.ReactNode }[] = [
    { id: 'improve', label: 'Improve', icon: <SparklesIcon /> },
    { id: 'shorten', label: 'Shorten', icon: <ShortenIcon /> },
    { id: 'expand', label: 'Expand', icon: <ExpandIcon /> },
    { id: 'custom', label: 'Custom', icon: <CustomIcon /> },
];

export const AiToolbar: React.FC<AiToolbarProps> = ({ selection, onIterate, textareaId }) => {
  const [customInput, setCustomInput] = useState<string>('');
  const [showCustomInput, setShowCustomInput] = useState<boolean>(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const calculatePosition = () => {
      const textarea = document.getElementById(textareaId);
      if (!textarea || !toolbarRef.current) return;
      
      const toolbarHeight = toolbarRef.current.offsetHeight;
      const top = selection.top - toolbarHeight - 10;
      const left = selection.left + (selection.width / 2);

      setPosition({ top, left });
    };

    calculatePosition();
    // Recalculate if custom input is shown/hidden
    // A small delay to allow the DOM to update
    const timer = setTimeout(calculatePosition, 50);
    return () => clearTimeout(timer);
  }, [selection, showCustomInput, textareaId]);

  const handleToolClick = (tool: AiTool) => {
    if (tool === 'custom') {
      setShowCustomInput(true);
    } else {
      onIterate(tool);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInput.trim()) {
      onIterate('custom', customInput.trim());
      setCustomInput('');
      setShowCustomInput(false);
    }
  };

  return (
    <div
      ref={toolbarRef}
      className="absolute z-10 bg-gray-900 border border-gray-800 rounded-lg shadow-2xl flex items-center transition-all duration-150 ease-out"
      style={{ 
          top: `${position.top}px`, 
          left: `${position.left}px`,
          transform: 'translateX(-50%)',
          visibility: position.top === 0 ? 'hidden' : 'visible'
        }}
    >
      {!showCustomInput ? (
        <div className="flex items-center p-1 space-x-1">
          {TOOL_OPTIONS.map(tool => (
            <button
              key={tool.id}
              onClick={() => handleToolClick(tool.id)}
              className="flex items-center space-x-2 px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-colors"
              title={tool.label}
            >
              {tool.icon}
              <span className="hidden sm:inline">{tool.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={handleCustomSubmit} className="flex items-center w-64">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="e.g., make it more formal"
            className="w-full bg-transparent px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none"
            autoFocus
          />
          <button type="submit" className="p-2 text-gray-400 hover:text-brand-500 transition-colors">
            <PaperPlaneIcon />
          </button>
        </form>
      )}
    </div>
  );
};
