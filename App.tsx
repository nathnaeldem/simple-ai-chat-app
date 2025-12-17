import React, { useState, useRef, useEffect } from 'react';
import { Chat } from '@google/genai';
import { createChatSession } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { Message, Role } from './types';
import { Sparkles, AlertCircle } from 'lucide-react';
import { GenerateContentResponse } from '@google/genai';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Store the chat instance in a ref to persist across renders
  const chatSessionRef = useRef<Chat | null>(null);

  // Initialize chat session on mount
  useEffect(() => {
    try {
      chatSessionRef.current = createChatSession();
    } catch (err) {
      console.error("Failed to initialize chat session:", err);
      setError("Failed to initialize chat. Please check your API configuration.");
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (content: string) => {
    if (!chatSessionRef.current) return;

    // Create user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content,
      timestamp: new Date(),
    };

    // Create placeholder AI message
    const aiMessageId = (Date.now() + 1).toString();
    const initialAiMessage: Message = {
      id: aiMessageId,
      role: Role.MODEL,
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMessage, initialAiMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const resultStream = await chatSessionRef.current.sendMessageStream({ message: content });
      
      let fullContent = '';

      for await (const chunk of resultStream) {
        const chunkText = (chunk as GenerateContentResponse).text;
        fullContent += chunkText;
        
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === aiMessageId 
              ? { ...msg, content: fullContent } 
              : msg
          )
        );
      }

      // Finalize the message (remove isStreaming)
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === aiMessageId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );

    } catch (err: any) {
      console.error("Chat Error:", err);
      setError(err.message || "Something went wrong. Please try again.");
      
      // Remove the empty/partial AI message if it failed completely with no content
      setMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg.id === aiMessageId && !lastMsg.content) {
          return prev.slice(0, -1);
        }
        return prev.map(msg => msg.id === aiMessageId ? {...msg, isStreaming: false} : msg);
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="flex-none bg-white border-b border-gray-200 px-6 py-4 shadow-sm z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary-100 p-2 rounded-lg">
              <Sparkles className="text-primary-600 w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">Gemini Assistant</h1>
              <p className="text-xs text-gray-500 font-medium">Flash 2.5 Model</p>
            </div>
          </div>
          <div className="hidden sm:block">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Online
            </span>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
        <div className="max-w-4xl mx-auto flex flex-col min-h-full">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-60">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
                <Sparkles className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-700 mb-2">How can I help you today?</h2>
                <p className="text-gray-500 max-w-sm mx-auto">
                  I can help you write code, plan your next trip, or explain complex topics simply.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                {['Explain quantum physics', 'Write a poem about rain', 'Debug my Python code', 'Plan a dinner menu'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSendMessage(suggestion)}
                    className="px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 hover:border-primary-300 hover:text-primary-600 hover:shadow-sm transition-all text-left"
                  >
                    "{suggestion}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-6 pb-4">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
              </div>
              {error && (
                <div className="flex items-center gap-2 p-4 mb-6 text-sm text-red-700 bg-red-50 rounded-lg border border-red-100">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <p>{error}</p>
                </div>
              )}
              <div ref={messagesEndRef} className="h-4" />
            </>
          )}
        </div>
      </main>

      {/* Input Area */}
      <div className="flex-none">
        <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
}

export default App;