import React from 'react';
import { JourneyProvider, useJourney } from './context/JourneyContext';
import Stage1_Eligibility from './components/Stage1_Eligibility';
import Stage2_Education from './components/Stage2_Education';
import Stage3_Voting from './components/Stage3_Voting';
import Dashboard from './components/Dashboard';
import Verifier from './components/Verifier';
import Chatbot from './components/Chatbot';
import { motion, AnimatePresence } from 'motion/react';
import { Scale, ArrowLeft } from 'lucide-react';

import { auth } from './lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';

const AppContent: React.FC = () => {
  const { state, prevStage } = useJourney();
  const [user, setUser] = React.useState<FirebaseUser | null>(null);

  React.useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const handleLogin = () => {
    signInWithPopup(auth, new GoogleAuthProvider());
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const stages = [
    { id: 1, name: 'Eligibility Check', desc: state.eligibility.isEligible ? 'Verified Voter' : 'Pending' },
    { id: 2, name: 'Education Hub', desc: state.educationComplete ? 'Topics Mastered' : 'Action Required' },
    { id: 3, name: 'Virtual Booth', desc: state.voteConfirmed ? 'Vote Recorded' : 'Action Required' },
    { id: 4, name: 'Dashboard', desc: state.stage === 4 ? 'Analysis Ready' : 'Awaiting Steps' },
  ];

  const totalProgress = Math.min(((state.stage - 1) / 3) * 100 + (state.stage === 4 ? 33 : 0), 100);

  return (
    <div className="flex flex-col h-screen bg-[#F9FAFB] text-[#111827] font-sans overflow-hidden select-none">
      {/* Header Navigation */}
      <nav className="h-16 border-b border-gray-200 bg-white px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#1A56DB] rounded flex items-center justify-center">
              <div className="w-4 h-4 bg-white rotate-45"></div>
            </div>
            <span className="text-xl font-bold tracking-tight">Civic<span className="text-[#1A56DB]">Pulse</span></span>
          </div>

          {state.stage > 1 && (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={prevStage}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-500 hover:text-[#1A56DB] bg-gray-50 hover:bg-blue-50 rounded-lg transition-all border border-gray-100 uppercase tracking-widest"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </motion.button>
          )}
        </div>

        <div className="flex items-center gap-6">
          {!user ? (
            <button 
              onClick={handleLogin}
              className="text-[10px] font-bold text-gray-400 hover:text-[#1A56DB] uppercase tracking-widest transition-all"
            >
              Sign In
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-bold text-gray-900 leading-none">{user.displayName}</p>
                <button 
                  onClick={handleLogout}
                  className="text-[8px] font-bold text-red-500 hover:text-red-700 uppercase tracking-tighter transition-colors"
                >
                  Sign Out
                </button>
              </div>
              <img 
                src={user.photoURL || ""} 
                alt="Profile" 
                className="w-8 h-8 rounded-full border border-gray-100" 
                referrerPolicy="no-referrer"
              />
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-100">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-[10px] font-bold uppercase tracking-wider">Journey {Math.round(totalProgress)}% Complete</span>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar: Journey Progress */}
        <aside className="hidden lg:flex w-80 border-r border-gray-200 bg-white p-8 flex-col gap-10 overflow-y-auto shrink-0">
          <div className="space-y-1">
            <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Roadmap</h2>
            <p className="text-xl font-extrabold text-gray-900 tracking-tight">Your Voter Journey</p>
          </div>

          <div className="space-y-1">
            {stages.map((s, idx) => (
              <div key={s.id} className="flex gap-5">
                <div className="flex flex-col items-center">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    state.stage > s.id 
                      ? 'bg-[#1A56DB] text-white ring-4 ring-blue-50' 
                      : state.stage === s.id 
                        ? 'border-2 border-[#1A56DB] text-[#1A56DB] bg-white ring-4 ring-blue-50' 
                        : 'border-2 border-gray-200 text-gray-300 bg-white'
                  }`}>
                    {state.stage > s.id ? '✓' : s.id}
                  </div>
                  {idx < stages.length - 1 && (
                    <div className={`w-0.5 h-12 transition-colors ${state.stage > s.id ? 'bg-[#1A56DB]' : 'bg-gray-100'}`}></div>
                  )}
                </div>
                <div className="pt-1.5">
                  <p className={`font-bold text-sm ${state.stage === s.id ? 'text-[#1A56DB]' : 'text-gray-900'}`}>{s.name}</p>
                  <p className="text-[10px] text-gray-500 font-medium uppercase tracking-tight">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto">
             <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-[#1A56DB]">
                   <Scale className="w-5 h-5" />
                </div>
                <div>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Election Status</p>
                   <p className="text-sm font-bold text-gray-900">Active Cycle 2024</p>
                </div>
             </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 overflow-y-auto bg-[#F9FAFB] p-6 sm:p-10 relative">
          <div className="max-w-4xl mx-auto">
            <AnimatePresence mode="wait">
              {state.stage === 1 && (
                <motion.div 
                  key="s1" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }} 
                  transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                >
                  <Stage1_Eligibility />
                </motion.div>
              )}
              {state.stage === 2 && (
                <motion.div 
                  key="s2" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }} 
                  transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                >
                  <Stage2_Education />
                </motion.div>
              )}
              {state.stage === 3 && (
                <motion.div 
                  key="s3" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }} 
                  transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                >
                  <Stage3_Voting />
                </motion.div>
              )}
              {state.stage === 4 && (
                <motion.div 
                  key="s4" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                  className="space-y-12"
                >
                  <Dashboard />
                  <Verifier />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Chatbot />
        </section>
      </div>

      {/* Bottom Bar Info */}
      <footer className="h-auto py-2 bg-white border-t border-gray-200 px-8 flex flex-col sm:flex-row items-center justify-between shrink-0 gap-2">
        <span className="text-[8px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-[0.2em] text-center sm:text-left">Data Source: ECI Public Archives 2024</span>
        <span className="text-[8px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-[0.2em] italic text-center sm:text-right">Non-partisan • Educational Use Only</span>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <JourneyProvider>
      <AppContent />
    </JourneyProvider>
  );
}
