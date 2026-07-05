import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  User, 
  Loader2,
  Stethoscope
} from 'lucide-react';
import { chatApi } from '../services/api';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

export const MedicalAI: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'bot',
      text: "Bonjour ! Je suis votre Assistant Médical VitalStock. Je peux vérifier le stock de notre officine à Rabat, vous renseigner sur nos catégories, ou vous donner des conseils de santé de base. Comment puis-je vous aider ?"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSuggestionClick = (text: string) => {
    if (loading) return;
    submitMessage(text);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;
    submitMessage(inputValue.trim());
    setInputValue('');
  };

  const submitMessage = async (userText: string) => {
    // Add user message to state
    const newMessages = [...messages, { sender: 'user' as const, text: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      // Call secure Spring Boot backend proxy endpoint
      const botReply = await chatApi.chat(newMessages);
      setMessages(prev => [...prev, { sender: 'bot' as const, text: botReply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev, 
        { sender: 'bot' as const, text: "Désolé, j'ai rencontré un problème temporaire de connexion à l'assistant médical. Veuillez réessayer." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 print:hidden font-sans">
      
      {/* 1. FLOATING CHAT BUBBLE TRIGGER */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-lg shadow-teal-500/30 hover:bg-teal-700 hover:scale-105 active:scale-95 transition-all cursor-pointer relative group"
        >
          <div className="absolute inset-0 rounded-full border-2 border-teal-400 animate-ping opacity-45 pointer-events-none" />
          <MessageSquare className="h-6 w-6 group-hover:rotate-12 transition-transform" />
        </button>
      )}

      {/* 2. CHATBOX CONSOLE WINDOW */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[500px] rounded-3xl border border-slate-200 bg-white shadow-2xl flex flex-col justify-between overflow-hidden animate-fadeIn duration-200">
          
          {/* Header Panel */}
          <div className="bg-gradient-to-r from-teal-600 to-teal-550 text-white p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-white/10 text-white flex items-center justify-center border border-white/20">
                <Stethoscope className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold block">Assistant Pharma AI</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[9px] text-teal-150 font-bold uppercase tracking-wider">VitalStock Rabat</span>
                </div>
              </div>
            </div>
            
            {/* Close trigger */}
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Log area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
            {messages.map((m, index) => {
              const isBot = m.sender === 'bot';

              return (
                <div key={index} className={`flex gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}>
                  
                  {/* Bot Avatar Icon */}
                  {isBot && (
                    <div className="h-7 w-7 rounded-lg bg-teal-50 text-teal-650 flex items-center justify-center shrink-0 border border-teal-100 mt-1">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  {/* Message Bubble text */}
                  <div className={`rounded-2xl p-3 text-xs leading-relaxed max-w-[78%] font-medium ${
                    isBot 
                      ? 'bg-white border border-slate-100 text-slate-700 shadow-sm'
                      : 'bg-teal-600 text-white shadow-sm'
                  }`}>
                    {m.text}
                  </div>

                  {/* User initials wrapper */}
                  {!isBot && (
                    <div className="h-7 w-7 rounded-lg bg-teal-50 text-teal-650 flex items-center justify-center shrink-0 border border-teal-100 mt-1">
                      <User className="h-4 w-4" />
                    </div>
                  )}

                </div>
              );
            })}

            {/* Typing Loader Indicator */}
            {loading && (
              <div className="flex gap-2.5 justify-start">
                <div className="h-7 w-7 rounded-lg bg-teal-50 text-teal-650 flex items-center justify-center shrink-0 border border-teal-100 mt-1">
                  <Bot className="h-4 w-4 animate-spin" />
                </div>
                <div className="rounded-2xl p-3 bg-white border border-slate-100 text-slate-400 text-xs shadow-sm flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Recherche dans le catalogue...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions Ribbon */}
          {messages.length === 1 && !loading && (
            <div className="px-4 py-2 bg-slate-50 border-t border-b border-slate-100 space-y-1.5 text-left shrink-0">
              <span className="text-[8px] font-extrabold uppercase tracking-wider text-slate-400 block">Suggestions rapides :</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleSuggestionClick("Quels médicaments avez-vous en stock ?")}
                  className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[10px] text-slate-600 hover:border-teal-500 hover:text-teal-700 transition-all cursor-pointer font-medium"
                >
                  📦 Voir le stock
                </button>
                <button
                  onClick={() => handleSuggestionClick("Avez-vous du paracétamol ou Doliprane ?")}
                  className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[10px] text-slate-600 hover:border-teal-500 hover:text-teal-700 transition-all cursor-pointer font-medium"
                >
                  💊 Doliprane ?
                </button>
                <button
                  onClick={() => handleSuggestionClick("Quels sont vos horaires et localisation à Rabat ?")}
                  className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[10px] text-slate-600 hover:border-teal-500 hover:text-teal-700 transition-all cursor-pointer font-medium"
                >
                  📍 Horaires & Contact
                </button>
              </div>
            </div>
          )}

          {/* Footer form inputs */}
          <form onSubmit={handleFormSubmit} className="p-3 border-t border-slate-150 bg-white flex items-center gap-2 shrink-0">
            <input
              type="text"
              placeholder="Posez votre question de santé..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-100 transition-all"
              required
              disabled={loading}
            />
            <button
              type="submit"
              className="h-8 w-8 rounded-xl bg-teal-600 text-white flex items-center justify-center hover:bg-teal-700 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
              disabled={loading || !inputValue.trim()}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
};
export default MedicalAI;
