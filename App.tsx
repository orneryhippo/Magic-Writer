
import React, { useState, useCallback, useEffect } from 'react';
import { InitialPrompt } from './components/InitialPrompt';
import { Editor } from './components/Editor';
import { AiToolbar } from './components/AiToolbar';
import { SuggestionCard } from './components/SuggestionCard';
import { generateInitialContent, iterateOnText, getProactiveSuggestions } from './services/geminiService';
import type { AiTool, SelectionRange, Suggestion, AttachedFile } from './types';
import { useDebounce } from './hooks/useDebounce';

export default function App() {
  const [content, setContent] = useState<string>('');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [iterationLoading, setIterationLoading] = useState<boolean>(false);
  const [selection, setSelection] = useState<SelectionRange | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestionLoading, setSuggestionLoading] = useState<boolean>(false);
  
  const debouncedContent = useDebounce(content, 2000);

  const handleInitialGenerate = async (prompt: string, file: AttachedFile | null) => {
    setIsLoading(true);
    setHasStarted(true);
    setContent('');
    try {
      const initialContent = await generateInitialContent(prompt, file);
      setContent(initialContent);
    } catch (error) {
      console.error("Failed to generate initial content:", error);
      setContent("Sorry, I couldn't generate the content. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextIteration = useCallback(async (tool: AiTool, customInstruction?: string) => {
    if (!selection || selection.start === selection.end) return;
    
    setIterationLoading(true);
    const selectedText = content.substring(selection.start, selection.end);
    
    try {
      const newText = await iterateOnText(selectedText, content, tool, customInstruction);
      const newContent = content.substring(0, selection.start) + newText + content.substring(selection.end);
      setContent(newContent);
      setSelection(null);
    } catch (error) {
      console.error("Failed to iterate on text:", error);
    } finally {
      setIterationLoading(false);
    }
  }, [content, selection]);

  const handleAcceptSuggestion = (suggestion: Suggestion) => {
    setContent(currentContent => currentContent.replace(suggestion.originalText, suggestion.suggestedChange));
    setSuggestions(currentSuggestions => currentSuggestions.filter(s => s.originalText !== suggestion.originalText));
  };

  const handleDismissSuggestion = (suggestion: Suggestion) => {
     setSuggestions(currentSuggestions => currentSuggestions.filter(s => s.originalText !== suggestion.originalText));
  };
  
  useEffect(() => {
    if (debouncedContent && debouncedContent.split(' ').length > 20 && !isLoading && !iterationLoading) {
      const fetchSuggestions = async () => {
        setSuggestionLoading(true);
        try {
          const newSuggestions = await getProactiveSuggestions(debouncedContent);
          // Filter out suggestions for text that no longer exists
          const validSuggestions = newSuggestions.filter(s => debouncedContent.includes(s.originalText));
          setSuggestions(validSuggestions);
        } catch (error) {
          console.error("Failed to fetch suggestions:", error);
        } finally {
          setSuggestionLoading(false);
        }
      };
      fetchSuggestions();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedContent]);


  return (
    <div className="min-h-screen bg-gray-950 font-sans">
      <main className="container mx-auto px-4 py-8 md:py-16">
        {!hasStarted && <InitialPrompt onGenerate={handleInitialGenerate} />}
        
        {hasStarted && (
          <div className="relative">
            <Editor
              content={content}
              onContentChange={setContent}
              onSelectionChange={setSelection}
              isLoading={isLoading}
              suggestions={suggestions}
            />
             {selection && selection.start !== selection.end && !iterationLoading && (
              <AiToolbar 
                selection={selection} 
                onIterate={handleTextIteration} 
                textareaId="main-editor"
              />
            )}
            {iterationLoading && selection && (
              <div 
                className="absolute bg-brand-500/20 animate-pulse rounded-md"
                style={{
                  top: `calc(${selection.top}px - 0.5rem)`, 
                  left: `calc(${selection.left}px - 0.5rem)`, 
                  width: `calc(${selection.width}px + 1rem)`, 
                  height: `calc(${selection.height}px + 1rem)`
                }}
              />
            )}
            <div className="absolute top-0 -right-4 hidden lg:block transform translate-x-full w-72 space-y-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">AI Suggestions</h3>
               {suggestionLoading && !suggestions.length && <p className="text-sm text-gray-500">Analyzing...</p>}
               {suggestions.map((suggestion, index) => (
                <SuggestionCard 
                  key={index}
                  suggestion={suggestion}
                  onAccept={handleAcceptSuggestion}
                  onDismiss={handleDismissSuggestion}
                />
              ))}
              {!suggestionLoading && !suggestions.length && debouncedContent.length > 20 && (
                  <p className="text-sm text-gray-500">No suggestions at the moment. Keep writing!</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
