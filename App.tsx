import React, { useState, useRef, useEffect } from 'react';
import { Calculator, Sparkles, Trash2 } from 'lucide-react';
import { Message, Attachment } from './types';
import ChatMessage from './components/ChatMessage';
import InputArea from './components/InputArea';
import { sendMessageToGemini } from './services/gemini';
import { v4 as uuidv4 } from 'uuid'; // Standard practice for unique IDs, but we will use simple Date.now for fewer deps if needed. I'll use random string helper.

// Simple ID generator to avoid extra deps
const generateId = () => Math.random().toString(36).substring(2, 9);

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string, attachments: Attachment[]) => {
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      text: text,
      attachments: attachments,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Get the response
      const responseText = await sendMessageToGemini(messages, text, attachments);
      
      const botMessage: Message = {
        id: generateId(),
        role: 'model',
        text: responseText,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Failed to generate response", error);
      const errorMessage: Message = {
        id: generateId(),
        role: 'model',
        text: "I'm sorry, I encountered an error while processing your request. Please check your connection and try again.",
        timestamp: Date.now(),
        isError: true
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear the current conversation?")) {
      setMessages([]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Calculator size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Math Helper</h1>
            <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
              Powered by Gemini 1.5 Pro <Sparkles size={10} className="text-amber-500" />
            </p>
          </div>
        </div>
        
        {messages.length > 0 && (
          <button 
            onClick={handleClearChat}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Clear conversation"
          >
            <Trash2 size={20} />
          </button>
        )}
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto scrollbar-thin p-4 md:p-6 w-full max-w-4xl mx-auto">
        
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
            <div className="w-20 h-20 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6">
              <Calculator size={40} className="text-indigo-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">What can I help you solve?</h2>
            <p className="text-slate-500 max-w-md mb-8 leading-relaxed">
              I can solve complex math problems, explain concepts step-by-step, 
              and even analyze handwritten equations from photos.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg">
              <button 
                onClick={() => handleSendMessage("Solve this quadratic equation: x^2 - 5x + 6 = 0", [])}
                className="p-4 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md rounded-xl text-left transition-all group"
              >
                <span className="block text-sm font-medium text-slate-700 mb-1 group-hover:text-indigo-600">Algebra</span>
                <span className="block text-xs text-slate-400">Solve x² - 5x + 6 = 0</span>
              </button>
              <button 
                onClick={() => handleSendMessage("Explain the Pythagorean theorem with an example.", [])}
                className="p-4 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md rounded-xl text-left transition-all group"
              >
                <span className="block text-sm font-medium text-slate-700 mb-1 group-hover:text-indigo-600">Geometry</span>
                <span className="block text-xs text-slate-400">Explain Pythagorean theorem</span>
              </button>
              <button 
                 onClick={() => handleSendMessage("What is the derivative of sin(x) * x^2?", [])}
                className="p-4 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md rounded-xl text-left transition-all group"
              >
                <span className="block text-sm font-medium text-slate-700 mb-1 group-hover:text-indigo-600">Calculus</span>
                <span className="block text-xs text-slate-400">Derivative of sin(x) * x²</span>
              </button>
              <div className="p-4 border border-dashed border-slate-300 rounded-xl text-center flex flex-col items-center justify-center text-slate-400">
                <span className="text-sm">Upload a photo</span>
                <span className="text-[10px] mt-1">Snap a picture of your homework</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-6">
                 <div className="flex max-w-[75%] gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                      <Sparkles size={18} />
                    </div>
                    <div className="bg-white border border-slate-200 px-5 py-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Input Area */}
      <InputArea onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;
