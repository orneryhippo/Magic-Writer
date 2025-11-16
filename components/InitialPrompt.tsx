
import React, { useState, useRef } from 'react';
import { PaperPlaneIcon, FileIcon } from './icons';
import type { AttachedFile } from '../types';

interface InitialPromptProps {
  onGenerate: (prompt: string, file: AttachedFile | null) => void;
}

export const InitialPrompt: React.FC<InitialPromptProps> = ({ onGenerate }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // remove data:mime/type;base64, part
        resolve(result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isSubmitting) return;

    setIsSubmitting(true);
    let attachedFile: AttachedFile | null = null;
    if (file) {
      try {
        const base64Data = await fileToBase64(file);
        attachedFile = {
          data: base64Data,
          mimeType: file.type,
        };
      } catch (error) {
        console.error("Error converting file to base64", error);
        setIsSubmitting(false);
        return;
      }
    }

    onGenerate(prompt, attachedFile);
  };
  
  return (
    <div className="max-w-3xl mx-auto text-center flex flex-col items-center justify-center min-h-[70vh]">
      <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Magic Writer AI</h1>
      <p className="text-lg text-gray-400 mb-8">Your AI thought partner for writing.</p>
      
      <form onSubmit={handleSubmit} className="w-full">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg p-4 pr-12 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            rows={3}
            placeholder="e.g., Write a blog post about the future of AI in creative writing..."
          />
          <button
            type="submit"
            disabled={isSubmitting || !prompt.trim()}
            className="absolute right-3 top-3 p-2 rounded-full bg-brand-500 text-white disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-brand-500/90 transition-colors"
          >
            <PaperPlaneIcon />
          </button>
        </div>
        <div className="flex items-center justify-between mt-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 text-sm text-gray-500 hover:text-white transition-colors"
            >
              <FileIcon />
              <span>{file ? file.name : 'Attach a file (optional)'}</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              className="hidden"
            />
            <p className="text-xs text-gray-500">Use Pro for complex tasks, Flash for speed.</p>
        </div>
      </form>
    </div>
  );
};
