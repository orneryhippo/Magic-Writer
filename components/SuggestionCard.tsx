
import React from 'react';
import type { Suggestion } from '../types';
import { CheckIcon, CloseIcon } from './icons';

interface SuggestionCardProps {
  suggestion: Suggestion;
  onAccept: (suggestion: Suggestion) => void;
  onDismiss: (suggestion: Suggestion) => void;
}

export const SuggestionCard: React.FC<SuggestionCardProps> = ({ suggestion, onAccept, onDismiss }) => {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 animate-fade-in">
      <p className="text-xs font-semibold text-brand-500 uppercase mb-2">{suggestion.reason}</p>
      
      <div className="space-y-2 text-sm">
        <p className="line-through text-gray-500">{suggestion.originalText}</p>
        <p className="text-gray-300">{suggestion.suggestedChange}</p>
      </div>

      <div className="flex items-center justify-end space-x-2 mt-4">
         <button 
          onClick={() => onDismiss(suggestion)}
          className="p-1.5 text-gray-500 hover:bg-gray-800 rounded-full transition-colors"
          title="Dismiss"
        >
          <CloseIcon />
        </button>
        <button 
          onClick={() => onAccept(suggestion)}
          className="p-1.5 text-green-400 hover:bg-green-400/10 rounded-full transition-colors"
          title="Accept"
        >
          <CheckIcon />
        </button>
      </div>
    </div>
  );
};
