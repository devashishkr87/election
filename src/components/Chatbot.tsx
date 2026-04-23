import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, X, Send, Loader2, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your Indian Election Assistant. How can I help you today? You can ask about the voting process, IDs, or polling stations.' }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await axios.post('/api/v1/ai/chat', { 
        message: userMessage,
        history: messages 
      });
      
      // Artificial delay for better UX as requested
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
        setLoading(false);
      }, 800);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now." }]);
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button 
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-8 right-8 w-14 h-14 bg-[#111827] text-white rounded-full shadow-2xl flex items-center justify-center z-[100] transition-all border-4 border-white"
        aria-label="Open election assistant"
      >
        {isOpen ? <X className="w-6 h-6" /> : <div className="w-5 h-5 border-b-2 border-r-2 border-white rotate-45 mb-1" />}
      </motion.button>

      {/* Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-28 right-8 w-[380px] max-w-[calc(100vw-4rem)] h-[550px] bg-white rounded-2xl shadow-2xl overflow-hidden z-[100] border border-gray-200 flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                 <h3 className="text-xs font-black uppercase tracking-widest text-[#111827]">Civic Assistant</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-300 hover:text-gray-500">
                 <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-xl text-xs leading-relaxed font-bold tracking-tight ${
                    msg.role === 'user' 
                    ? 'bg-[#1A56DB] text-white rounded-tr-none' 
                    : 'bg-white border border-gray-200 text-[#111827] rounded-tl-none'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 p-4 rounded-xl rounded-tl-none flex gap-1.5 items-center">
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask a question..."
                  className="flex-grow px-4 py-3 bg-gray-50 rounded-lg outline-none text-xs font-bold border border-transparent focus:border-gray-200 transition-all font-sans"
                />
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="p-3 bg-[#111827] text-white rounded-lg hover:bg-black transition-all disabled:opacity-30"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
