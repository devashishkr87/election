import React, { useState } from 'react';
import { useJourney } from '../context/JourneyContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, AlertCircle, Cpu, Loader2 } from 'lucide-react';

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

  const handleLearnMore = async (topicId: string, title: string) => {
    setSelectedTopic(title);
    setLoading(true);
    try {
      const response = await axios.post('/api/v1/ai/explain', { topic: title });
      setModalData(response.data);
      setViewedCount(prev => new Set(prev).add(topicId));
    } catch (error) {
      console.error(error);
      setModalData({ explanation: "Failed to load details. Please try again later." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="text-left">
        <h2 className="text-4xl font-extrabold text-[#111827] mb-3 tracking-tight">The Informed Citizen's Hub</h2>
        <p className="text-gray-500 max-w-2xl text-lg font-medium leading-relaxed">
          Before you vote, empower yourself with the core rules and 
          technologies that safeguard our democracy.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {topics.map((topic) => (
          <motion.div 
            key={topic.id}
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="p-8 flex-grow">
              <div className="w-10 h-10 bg-[#1A56DB] rounded flex items-center justify-center text-white mb-6">
                {topic.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{topic.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{topic.description}</p>
            </div>
            <button 
              onClick={() => handleLearnMore(topic.id, topic.title)}
              className={`w-full py-4 font-bold text-xs uppercase tracking-widest transition-all ${
                viewedCount.has(topic.id) 
                ? 'bg-gray-50 text-gray-400 hover:bg-gray-100' 
                : 'bg-[#1A56DB] text-white hover:bg-blue-700'
              }`}
            >
              Learn More
            </button>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center pt-6">
        <button 
          onClick={completeEducation}
          disabled={viewedCount.size < 3}
          className="px-12 py-5 bg-[#111827] text-white rounded-xl font-bold text-sm uppercase tracking-[0.2em] hover:bg-black transition-all disabled:opacity-30 disabled:shadow-none flex items-center gap-3 shadow-xl shadow-gray-200"
        >
          {viewedCount.size < 3 ? `Read all topics (${viewedCount.size}/3)` : 'Proceed to Voting Booth'}
        </button>
      </div>

      <AnimatePresence>
        {selectedTopic && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xl bg-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedTopic(null)}
                className="absolute top-8 right-8 p-1.5 hover:bg-gray-50 rounded-lg transition-all"
              >
                <X className="w-6 h-6 text-gray-400" />
              </button>

              <div className="space-y-8">
                <div className="space-y-2">
                   <div className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">AI Analysis</div>
                   <h3 className="text-3xl font-black text-gray-900 tracking-tight">{selectedTopic}</h3>
                </div>
                
                {loading ? (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Generating details...</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <p className="text-lg text-gray-700 leading-relaxed font-semibold">
                      {modalData?.explanation}
                    </p>
                    {modalData?.example && (
                      <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                        <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-3">Contextual Example</div>
                        <p className="text-gray-600 italic text-sm font-medium">"{modalData.example}"</p>
                      </div>
                    )}
                  </div>
                )}

                <button 
                  onClick={() => setSelectedTopic(null)}
                  className="w-full py-5 bg-[#111827] text-white rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-black transition-all shadow-lg"
                >
                  Confirm Understanding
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
