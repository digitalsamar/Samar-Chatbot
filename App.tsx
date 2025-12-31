
import React, { useState, useCallback, useEffect } from 'react';
import { Role, Message } from './types';
import { INITIAL_MESSAGE } from './constants';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import { samarService } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'initial',
      role: Role.SAMAR,
      text: INITIAL_MESSAGE,
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: inputText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const responseId = (Date.now() + 1).toString();
      let samarResponseText = "";
      
      // We use a temporary text for streaming
      setMessages(prev => [...prev, {
        id: responseId,
        role: Role.SAMAR,
        text: "",
        timestamp: new Date(),
      }]);

      await samarService.sendMessage(inputText, (chunk) => {
        samarResponseText += chunk;
        setMessages(prev => prev.map(m => 
          m.id === responseId ? { ...m, text: samarResponseText } : m
        ));
      });
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: 'error-' + Date.now(),
        role: Role.SAMAR,
        text: err.message || "Bhai, lagta hai internet slow hai. Ek baar check karke fir se try karo?",
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, isLoading]);

  const handleReset = useCallback(() => {
    samarService.resetChat();
    setMessages([
      {
        id: 'initial-' + Date.now(),
        role: Role.SAMAR,
        text: INITIAL_MESSAGE,
        timestamp: new Date(),
      }
    ]);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden">
      <Header onReset={handleReset} />
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <ChatInterface messages={messages} isLoading={isLoading} />
        
        {/* Input Area */}
        <div className="bg-white border-t border-slate-200 p-4 sticky bottom-0 z-10">
          <form 
            onSubmit={handleSendMessage}
            className="max-w-3xl mx-auto flex gap-2 sm:gap-4 items-center"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask Samar something..."
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-800"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className={`p-3 rounded-xl flex items-center justify-center transition-all ${
                !inputText.trim() || isLoading 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-orange-500 text-white hover:bg-orange-600 shadow-md active:scale-95'
              }`}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="currentColor" 
                className="w-6 h-6"
              >
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </form>
          <p className="text-[10px] text-center text-slate-400 mt-2 font-medium tracking-wide">
            SAMAR AI - YOUR FRIENDLY TECH DOST
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;
