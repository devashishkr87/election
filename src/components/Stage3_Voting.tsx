import React, { useState } from 'react';
import { useJourney } from '../context/JourneyContext';
import { motion, AnimatePresence } from 'motion/react';
import { Box, User, ArrowRight, RotateCcw, CheckCircle2 } from 'lucide-react';

const mockCandidates = [
  { id: 'c1', name: 'Narendra Modi', party: 'Bharatiya Janata Party (NDA)', color: 'bg-orange-500', symbol: 'BJP' },
  { id: 'c2', name: 'Rahul Gandhi', party: 'Indian National Congress (INDIA)', color: 'bg-blue-600', symbol: 'INC' },
  { id: 'c3', name: 'Arvind Kejriwal', party: 'Aam Aadmi Party (INDIA)', color: 'bg-blue-400', symbol: 'AAP' },
  { id: 'c4', name: 'Shashi Tharoor', party: 'Indian National Congress (INDIA)', color: 'bg-blue-600', symbol: 'INC' },
];

const Stage3_Voting: React.FC = () => {
  const { confirmVote } = useJourney();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [step, setStep] = useState<'idle' | 'voted' | 'confirmed'>('idle');

  const handleVote = (id: string) => {
    setSelectedId(id);
    setStep('voted');
  };

  const handleConfirm = () => {
    const candidate = mockCandidates.find(c => c.id === selectedId);
    if (candidate) {
      setStep('confirmed');
      // Animation delay before moving to stage 4 would be nice
    }
  };

  const selectedCandidate = mockCandidates.find(c => c.id === selectedId);

  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="text-left mb-12">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] mb-3 tracking-tight text-center">Virtual Voting Booth</h2>
        <p className="text-gray-500 text-center text-base sm:text-lg font-medium">
          Experience the voting process. Select a candidate to see your VVPAT slip.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 'idle' && (
          <motion.div 
            key="idle"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-4"
          >
            {mockCandidates.map((c) => (
              <button
                key={c.id}
                onClick={() => handleVote(c.id)}
                className="w-full bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-center justify-between hover:border-[#1A56DB] group transition-all"
              >
                <div className="flex items-center gap-6">
                  <div className={`w-14 h-14 ${c.color} rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner`}>
                    {c.symbol}
                  </div>
                  <div className="text-left">
                    <h4 className="text-xl font-bold text-gray-900 tracking-tight">{c.name}</h4>
                    <p className="text-xs text-blue-600 font-bold uppercase tracking-widest">{c.party}</p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                  <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[#1A56DB]" />
                </div>
              </button>
            ))}
          </motion.div>
        )}

        {step === 'voted' && selectedCandidate && (
          <motion.div 
            key="voted"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-3xl p-12 shadow-xl border border-gray-200 text-center"
          >
            <div className="flex justify-center mb-8">
              <div className={`w-24 h-24 ${selectedCandidate.color} rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-2xl skew-x-3`}>
                {selectedCandidate.symbol}
              </div>
            </div>
            
            <h3 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{selectedCandidate.name}</h3>
            <p className="text-lg text-blue-600 font-bold uppercase tracking-[0.25em] mb-12">{selectedCandidate.party}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={() => setStep('idle')}
                className="flex items-center justify-center gap-2 py-4 border border-gray-200 text-gray-400 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-gray-50 transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Change
              </button>
              <button 
                onClick={handleConfirm}
                className="flex items-center justify-center gap-2 py-4 bg-[#1A56DB] text-white rounded-xl font-bold uppercase tracking-[0.15em] text-xs hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirm Vote
              </button>
            </div>
          </motion.div>
        )}

        {step === 'confirmed' && selectedCandidate && (
          <motion.div 
            key="confirmed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-12"
          >
            <div className="relative overflow-hidden bg-gray-100 rounded-3xl p-1 h-96 flex flex-col justify-end border border-gray-200">
               <div className="absolute top-0 left-0 right-0 h-16 bg-gray-200 border-b border-gray-300 flex items-center justify-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Printer Output Bay</div>
              <motion.div 
                initial={{ y: -400 }}
                animate={{ y: -40 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 50 }}
                className="mx-auto w-64 bg-white p-8 rounded-b-lg shadow-2xl border border-gray-200 font-mono text-center"
              >
                <div className="border-b-2 border-dashed border-gray-200 mb-6 pb-2">
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Election Commission</div>
                  <div className="text-[8px] text-gray-400 italic">VVPAT VERIFICATION UNIT</div>
                </div>
                
                <div className="text-[9px] font-bold text-gray-400 mb-1 uppercase tracking-tighter">Candidate Selected</div>
                <div className="text-sm font-black mb-4 uppercase text-gray-900">{selectedCandidate.name}</div>
                
                <div className="text-[9px] font-bold text-gray-400 mb-1 uppercase tracking-tighter">Political Party</div>
                <div className="text-sm font-black mb-4 uppercase text-gray-900 border border-gray-100 py-1 inline-block px-3">{selectedCandidate.party}</div>

                <div className="border-t border-gray-100 pt-3 text-[8px] text-gray-400">
                  TOKEN: {Math.random().toString(36).substring(7).toUpperCase()} <br/>
                  {new Date().toLocaleString()}
                </div>
              </motion.div>
            </div>

            <div className="text-center">
              <button 
                onClick={() => confirmVote({
                  candidateId: selectedCandidate.id,
                  candidateName: selectedCandidate.name,
                  party: selectedCandidate.party,
                  timestamp: new Date().toISOString()
                })}
                className="px-16 py-6 bg-[#111827] text-white rounded-xl font-bold text-lg uppercase tracking-[0.2em] hover:bg-black shadow-2xl shadow-gray-300 transition-all flex items-center gap-4 mx-auto"
              >
                Go to Dashboard <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Stage3_Voting;
