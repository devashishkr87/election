import React, { useState } from 'react';
import { useJourney } from '../context/JourneyContext';

const Stage1_Eligibility: React.FC = () => {
  const { setEligibility } = useJourney();
  const [age, setAge] = useState<number | ''>('');
  const [isRegistered, setIsRegistered] = useState<boolean | null>(null);
  const [message, setMessage] = useState<{ text: string, type: 'info' | 'success' | 'error' } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (age === '' || isRegistered === null) return;

    if (age < 18) {
      setMessage({ 
        text: "You are not yet eligible to vote. In India, you must be 18+ to be added to the electoral roll.", 
        type: 'info' 
      });
    } else if (isRegistered) {
      setMessage({ 
        text: "Eligibility verified! You are on the electoral roll. Proceed to learn about the process.", 
        type: 'success' 
      });
      setTimeout(() => setEligibility(age, true), 1500);
    } else {
      setMessage({ 
        text: "You are eligible but not registered. Visit voters.eci.gov.in (Form 6) to register now.", 
        type: 'info' 
      });
    }
  };

  return (
    <div className="glass-card p-6 sm:p-12">
      <div className="mb-12">
        <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">Are you ready to vote?</h2>
        <p className="text-gray-500 dark:text-gray-400 text-base font-medium leading-relaxed">Let's verify your status for the upcoming Indian General Elections to ensure you're part of the world's largest democratic exercise.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="space-y-3">
          <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em]">Your Age (Years)</label>
          <input 
            type="number" 
            min="1" 
            max="120" 
            required 
            value={age}
            onChange={(e) => setAge(e.target.value ? parseInt(e.target.value) : '')}
            className="w-full px-6 py-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 focus:border-blue-600 dark:focus:border-blue-600 transition-all outline-none text-2xl font-black text-gray-900 dark:text-white"
            placeholder="00"
          />
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em]">Electoral Registration Status</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setIsRegistered(true)}
              className={`px-6 py-5 rounded-2xl border-2 font-black transition-all text-[11px] uppercase tracking-widest ${isRegistered === true ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-400 dark:text-gray-600 hover:border-gray-300 dark:hover:border-gray-700'}`}
            >
              Confirmed Registered
            </button>
            <button
              type="button"
              onClick={() => setIsRegistered(false)}
              className={`px-6 py-5 rounded-2xl border-2 font-black transition-all text-[11px] uppercase tracking-widest ${isRegistered === false ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-400 dark:text-gray-600 hover:border-gray-300 dark:hover:border-gray-700'}`}
            >
              Not Registered Yet
            </button>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={age === '' || isRegistered === null}
          className="btn-primary w-full py-6 rounded-2xl"
        >
          Verify Voting Status
        </button>
      </form>

      {message && (
        <div className={`mt-12 p-8 rounded-[2rem] border-2 ${
          message.type === 'success' ? 'bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900/30 text-green-700 dark:text-green-400' : 
          'bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30 text-blue-600 dark:text-blue-400'
        }`}>
          <div className="flex items-start gap-4">
             <div className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${message.type === 'success' ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`}></div>
             <div className="space-y-4">
                <p className="font-bold text-base leading-relaxed tracking-tight">{message.text}</p>
                {message.text.includes('voters.eci.gov.in') && (
                  <a href="https://voters.eci.gov.in" target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:scale-105 transition-transform">Visit Electoral Portal</a>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stage1_Eligibility;
