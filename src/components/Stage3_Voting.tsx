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
  const { state, confirmVote } = useJourney();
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
    }
  };

  const selectedCandidate = mockCandidates.find(c => c.id === selectedId);

  if (state.voteConfirmed) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-12 text-center space-y-8"
      >
        <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-green-500/20">
          <CheckCircle2 className="w-12 h-12 text-white" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-white tracking-tight uppercase">Vote Successfully Cast</h2>
          <p className="text-gray-400 text-lg font-medium max-w-md mx-auto">
            You have confirmed your vote. Your vote has been confirmed and cryptographically sealed within the decentralized registry.
          </p>
        </div>
        
        <div className="pt-8 border-t border-gray-800 grid grid-cols-2 gap-8 text-left">
          <div>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Receipt ID</p>
            <p className="text-xs font-mono text-blue-400 tracking-tighter">CP-{state.voteConfirmed.timestamp?.split('T')[0]}-{Math.random().toString(36).substring(7).toUpperCase()}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Status</p>
            <p className="text-xs font-black text-green-500 uppercase">Verified & Sealed</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-red-200 dark:border-red-900/50">
          <Box className="w-3 h-3" /> Live Control Unit
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter uppercase">Virtual Voting Booth</h2>
        <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg font-medium max-w-md mx-auto leading-relaxed">
          Experience the secure voting protocol. Select a candidate to verify your choice via the digital VVPAT slip.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 'idle' && (
          <motion.div 
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-4"
          >
            {mockCandidates.map((c) => (
              <button
                key={c.id}
                onClick={() => handleVote(c.id)}
                className="w-full glass-card p-6 flex items-center justify-between group transition-all hover:ring-2 hover:ring-blue-500/50 hover:bg-white/80 dark:hover:bg-gray-800/80"
              >
                <div className="flex items-center gap-6">
                  <div className={`w-14 h-14 ${c.color} rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg transform group-hover:scale-110 transition-transform`}>
                    {c.symbol}
                  </div>
                  <div className="text-left">
                    <h4 className="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase">{c.name}</h4>
                    <p className="text-[10px] text-blue-600 dark:text-blue-400 font-black uppercase tracking-[0.2em]">{c.party}</p>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full border border-gray-100 dark:border-gray-800 flex items-center justify-center group-hover:bg-blue-600 group-hover:border-blue-600 transition-all">
                  <ArrowRight className="w-5 h-5 text-gray-300 dark:text-gray-600 group-hover:text-white" />
                </div>
              </button>
            ))}
          </motion.div>
        )}

        {step === 'voted' && selectedCandidate && (
          <motion.div 
            key="voted"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="glass-card p-12 text-center"
          >
            <div className="flex justify-center mb-8">
              <div className={`w-28 h-28 ${selectedCandidate.color} rounded-3xl flex items-center justify-center text-white font-black text-4xl shadow-2xl ring-8 ring-white dark:ring-gray-900 transform rotate-3`}>
                {selectedCandidate.symbol}
              </div>
            </div>
            
            <h3 className="text-4xl font-black text-gray-900 dark:text-white mb-2 tracking-tighter uppercase">{selectedCandidate.name}</h3>
            <p className="text-base text-blue-600 dark:text-blue-400 font-black uppercase tracking-[0.5em] mb-12">{selectedCandidate.party}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
              <button 
                onClick={() => setStep('idle')}
                className="flex items-center justify-center gap-2 py-5 border-2 border-gray-200 dark:border-gray-800 text-gray-400 dark:text-gray-500 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Change Selection
              </button>
              <button 
                onClick={handleConfirm}
                className="flex items-center justify-center gap-2 py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all"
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
            <div className="relative overflow-hidden bg-gray-50 dark:bg-gray-900 rounded-[3rem] p-1 h-[28rem] flex flex-col justify-end border-4 border-gray-200 dark:border-gray-800 shadow-inner">
               <div className="absolute top-0 left-0 right-0 h-20 bg-gray-100 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700 flex items-center justify-center">
                  <div className="flex items-center gap-3">
                     <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                     <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em]">Secure Output Channel</span>
                  </div>
               </div>
              <motion.div 
                initial={{ y: -500 }}
                animate={{ y: -40 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 40, damping: 15 }}
                className="mx-auto w-72 bg-white p-10 rounded-xl shadow-2xl border-t-8 border-gray-100 font-mono text-center relative"
              >
                <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-gray-100 to-transparent"></div>
                <div className="border-b-2 border-dashed border-gray-200 mb-8 pb-4">
                  <div className="text-[10px] text-gray-900 font-black uppercase tracking-[0.2em] leading-none mb-1">Election Authority</div>
                  <div className="text-[8px] text-gray-400 dark:text-gray-500 italic uppercase">VVPAT Audit Verification</div>
                </div>
                
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-1">Choice</div>
                <div className="text-lg font-black mb-6 uppercase text-gray-900 tracking-tighter">{selectedCandidate.name}</div>
                
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-1">Group</div>
                <div className="text-xs font-black mb-8 uppercase text-gray-900 border-2 border-gray-900 py-2 px-4 inline-block">{selectedCandidate.party}</div>

                <div className="border-t-2 border-dashed border-gray-200 pt-4 text-[9px] text-gray-400 font-bold">
                  HASH: {Math.random().toString(16).substring(2, 10).toUpperCase()} <br/>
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
                className="btn-primary px-16 group/end"
              >
                Seal & Secure Ballot <ArrowRight className="w-5 h-5 group-hover/end:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Stage3_Voting;
