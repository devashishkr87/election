import React, { useState } from 'react';
import { useJourney } from '../context/JourneyContext';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, AlertCircle, Cpu, Loader2, ChevronRight } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

const topics = [
  {
    id: 'mcc',
    title: 'Model Code of Conduct',
    icon: <AlertCircle className="w-5 h-5" />,
    description: 'ECI guidelines for parties and candidates during elections to ensure a level playing field.'
  },
  {
    id: 'nota',
    title: 'NOTA (None Of The Above)',
    icon: <X className="w-5 h-5" />,
    description: 'Allows voters to officially register a vote of rejection for all candidates in their constituency.'
  },
  {
    id: 'evm_vvpat',
    title: 'EVM & VVPAT 2.0',
    icon: <Cpu className="w-5 h-5" />,
    description: 'The hardware workflow that ensures your electronic vote is physically verified by a paper slip.'
  }
];

const Stage2_Education: React.FC = () => {
  const { completeEducation } = useJourney();
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [modalData, setModalData] = useState<{ explanation: string, example?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [viewedCount, setViewedCount] = useState<Set<string>>(new Set());

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const handleLearnMore = async (topicId: string, title: string) => {
    setSelectedTopic(title);
    setLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide a detailed explanation and a real-world example for the following Indian election topic: "${title}". Return in JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING },
              example: { type: Type.STRING }
            },
            required: ["explanation", "example"]
          }
        }
      });
      
      const data = JSON.parse(response.text || "{}");
      setModalData(data);
      setViewedCount(prev => new Set(prev).add(topicId));
    } catch (error) {
      console.error(error);
      setModalData({ explanation: "Failed to load details from the election database. Please try again later." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="text-center md:text-left">
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter uppercase leading-none">The Informed Citizen's Hub</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-2xl text-base sm:text-xl font-medium leading-relaxed">
          Democracy thrives on information. Empower yourself with the core rules and 
          technologies that safeguard every single vote.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {topics.map((topic) => (
          <motion.div 
            key={topic.id}
            whileHover={{ y: -8 }}
            className="glass-card overflow-hidden flex flex-col group"
          >
            <div className="p-10 flex-grow">
              <div className="w-12 h-12 bg-blue-600 dark:bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-8 shadow-xl shadow-blue-500/20 group-hover:scale-110 transition-transform">
                {topic.icon}
              </div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-4 tracking-tight uppercase">{topic.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed font-medium">{topic.description}</p>
            </div>
            <button 
              onClick={() => handleLearnMore(topic.id, topic.title)}
              className={`w-full py-5 font-black text-[10px] uppercase tracking-[0.25em] transition-all border-t ${
                viewedCount.has(topic.id) 
                ? 'bg-gray-50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-500 border-gray-100 dark:border-gray-800' 
                : 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
              }`}
            >
              Explore Topic
            </button>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center pt-8">
        <button 
          onClick={completeEducation}
          disabled={viewedCount.size < 3}
          className="btn-primary"
        >
          {viewedCount.size < 3 ? `Unlock Knowledge (${viewedCount.size}/3)` : 'Proceed to Research Hub'}
        </button>
      </div>

      <AnimatePresence>
        {selectedTopic && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTopic(null)}
              className="absolute inset-0 bg-[#030712]/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="glass-card w-full max-w-xl p-6 sm:p-12 relative z-10 shadow-2xl border-gray-200 dark:border-gray-800 max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedTopic(null)}
                className="absolute top-8 right-8 p-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-all"
              >
                <X className="w-6 h-6 text-gray-400" />
              </button>

              <div className="space-y-10">
                <div className="space-y-2">
                   <div className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.3em]">AI Synthesis Agent</div>
                   <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">{selectedTopic}</h3>
                </div>
                
                {loading ? (
                  <div className="py-16 flex flex-col items-center gap-6">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                    <p className="text-gray-400 dark:text-gray-500 font-black uppercase text-[10px] tracking-[0.4em] animate-pulse">Computing Insight...</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <p className="text-lg sm:text-xl text-gray-800 dark:text-gray-200 leading-relaxed font-medium tracking-tight">
                      {modalData?.explanation}
                    </p>
                    {modalData?.example && (
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 relative">
                        <div className="absolute top-0 right-10 -translate-y-1/2 px-3 py-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-full text-[8px] font-black uppercase tracking-widest text-gray-400">Example</div>
                        <p className="text-gray-600 dark:text-gray-400 italic text-base font-medium">"{modalData.example}"</p>
                      </div>
                    )}
                  </div>
                )}

                <button 
                  onClick={() => setSelectedTopic(null)}
                  className="btn-primary w-full py-6 rounded-2xl"
                >
                  I Understand
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Stage2_Education;
