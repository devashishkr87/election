import React from 'react';
import { JourneyProvider, useJourney } from './context/JourneyContext';
import Stage1_Eligibility from './components/Stage1_Eligibility';
import Stage2_Education from './components/Stage2_Education';
import Stage3_Voting from './components/Stage3_Voting';
import Dashboard from './components/Dashboard';
import Verifier from './components/Verifier';
import Chatbot from './components/Chatbot';
import { motion, AnimatePresence } from 'motion/react';
import { Scale, ArrowLeft, Moon, Sun, Lock } from 'lucide-react';

import { auth } from './lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';

const AppContent: React.FC = () => {
  const { state, prevStage } = useJourney();
  const [user, setUser] = React.useState<FirebaseUser | null>(null);
  const [isDark, setIsDark] = React.useState(() => {
    const saved = localStorage.getItem('civicpulse_theme');
    return saved === 'dark';
  });
  const isInIframe = React.useMemo(() => {
    try {
      return window.self !== window.top;
    } catch (e) {
      return true;
    }
  }, []);

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('civicpulse_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  React.useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error: any) {
      console.error("Sign-in failed:", error);
      if (error.code === 'auth/popup-blocked') {
        alert("Sign-in popup was blocked by your browser. Please allow popups for this site or open the app in a new tab.");
      } else if (error.code === 'auth/unauthorized-domain') {
        alert("This domain is not authorized in the Firebase Console. You must add the current URL to the 'Authorized domains' list in the Firebase Authentication settings.");
      } else {
        alert(`Sign-in failed: ${error.message}`);
      }
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const stages = [
    { id: 1, name: 'Eligibility Check', desc: state.eligibility.isEligible ? 'Verified Voter' : 'Pending' },
    { id: 2, name: 'Education Hub', desc: state.educationComplete ? 'Topics Mastered' : 'Action Required' },
    { id: 3, name: 'Candidate Research', desc: state.stage > 3 ? 'Analysis Ready' : 'Decide Your Match' },
    { id: 4, name: 'Virtual Booth', desc: state.voteConfirmed ? 'Vote Recorded' : 'Cast Your Vote' },
  ];

  const totalProgress = Math.min(((state.stage - 1) / 3) * 100 + (state.stage === 4 ? 33 : 0), 100);

  return (
    <div className="flex flex-col h-screen bg-[#F9FAFB] dark:bg-[#030712] text-[#111827] dark:text-gray-100 font-sans overflow-hidden select-none transition-colors duration-300">
      {/* Header Navigation */}
      <nav className="h-16 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#030712]/80 backdrop-blur-md px-8 flex items-center justify-between shrink-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#1A56DB] rounded flex items-center justify-center shadow-lg shadow-blue-500/20">
              <div className="w-4 h-4 bg-white rotate-45"></div>
            </div>
            <span className="text-xl font-bold tracking-tight">Civic<span className="text-[#1A56DB]">Pulse</span></span>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-full">
            <Lock className="w-3 h-3 text-green-500" />
            <span className="text-[9px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">End-to-End Verified</span>
          </div>

          {state.stage > 1 && (
            <motion.button
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={prevStage}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-[#1A56DB] bg-gray-50 dark:bg-gray-900 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all border border-gray-100 dark:border-gray-800 uppercase tracking-widest"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </motion.button>
          )}
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all text-gray-400 hover:text-[#1A56DB]"
            title="Toggle Dark Mode"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          {!user ? (
            <div className="flex flex-col items-end">
              <button 
                onClick={handleLogin}
                className="text-[10px] font-bold text-[#1A56DB] hover:bg-blue-50 px-3 py-1 rounded-md uppercase tracking-widest transition-all border border-blue-100"
              >
                Sign In
              </button>
              {isInIframe && (
                <p className="text-[7px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">Auth: Use New Tab</p>
              )}
            </div>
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
        <aside className="hidden lg:flex w-84 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-[#030712] p-8 flex-col gap-10 overflow-y-auto shrink-0 shadow-[1px_0_0_0_rgba(0,0,0,0.05)] dark:shadow-none">
          <div className="space-y-1">
            <h2 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Roadmap</h2>
            <p className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">Your Voter Journey</p>
          </div>

          <div className="space-y-1">
            {stages.map((s, idx) => (
              <div key={s.id} className="flex gap-5 group">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    state.stage > s.id 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                      : state.stage === s.id 
                        ? 'bg-white dark:bg-gray-900 border-2 border-blue-600 text-blue-600 shadow-xl shadow-blue-500/10 scale-110 z-10' 
                        : 'border-2 border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-700 bg-white dark:bg-gray-900'
                  }`}>
                    {state.stage > s.id ? '✓' : s.id}
                  </div>
                  {idx < stages.length - 1 && (
                    <div className={`w-0.5 h-12 transition-colors duration-500 ${state.stage > s.id ? 'bg-blue-600' : 'bg-gray-100 dark:bg-gray-800'}`}></div>
                  )}
                </div>
                <div className="pt-2">
                  <p className={`font-bold text-sm transition-colors ${state.stage === s.id ? 'text-blue-600' : 'text-gray-900 dark:text-gray-200'}`}>{s.name}</p>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-tight mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto">
             <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-gray-100 dark:border-gray-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-sm text-blue-600 border border-gray-50 dark:border-gray-700">
                   <Scale className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Election Status</p>
                   <p className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">Active Round</p>
                </div>
             </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 overflow-y-auto bg-[#F9FAFB] dark:bg-[#080C14] p-6 sm:p-10 relative">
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
                  <Dashboard />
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
                  <Stage3_Voting />
                  {state.voteConfirmed && <Verifier />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Chatbot />
        </section>
      </div>

      {/* Bottom Bar Info */}
      <footer className="h-auto py-3 bg-white dark:bg-[#030712] border-t border-gray-200 dark:border-gray-800 px-8 flex flex-col sm:flex-row items-center justify-between shrink-0 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-[8px] sm:text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.2em] text-center sm:text-left">Blockchain Audited Backend • 2024 General Elections</span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-[8px] sm:text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.2em] italic">Non-partisan Educational Platform</span>
          <span className="text-[8px] sm:text-[9px] text-blue-600/50 dark:text-blue-400/30 font-bold uppercase tracking-[0.1em]">© CivicPulse Secure</span>
        </div>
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
