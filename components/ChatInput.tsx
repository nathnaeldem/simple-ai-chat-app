import React, { useState, useRef, useEffect } from 'react';
import { SendHorizontal, StopCircle } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSend(input);
      setInput('');
      // Reset height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [input]);

  return (
    <div className="border-t border-gray-200 bg-white p-4 pb-6 md:pb-8">
      <div className="max-w-4xl mx-auto relative">
        <form onSubmit={handleSubmit} className="relative flex items-end shadow-lg rounded-2xl bg-white border border-gray-200 focus-within:ring-2 focus-within:ring-primary-100 focus-within:border-primary-400 transition-all duration-200 overflow-hidden">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isLoading ? "Gemini is thinking..." : "Type a message..."}
            disabled={isLoading}
            className="w-full py-3.5 pl-4 pr-12 bg-transparent border-none resize-none focus:ring-0 text-gray-800 placeholder-gray-400 max-h-[150px] overflow-y-auto"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`absolute right-2 bottom-2 p-2 rounded-xl transition-all duration-200 ${
              input.trim() && !isLoading
                ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-sm'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isLoading ? <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> : <SendHorizontal size={20} />}
          </button>
        </form>
        <div className="text-center mt-2">
            <p className="text-xs text-gray-400">
                Powered by Gemini 2.5 Flash
            </p>
        </div>
      </div>
    </div>
  );
};