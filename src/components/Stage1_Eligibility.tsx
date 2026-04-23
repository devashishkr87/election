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
    <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-gray-200">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Are you ready to vote?</h2>
        <p className="text-gray-500 text-sm font-medium">First, let's check your eligibility for the upcoming Indian General Elections.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-3">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Your Age</label>
          <input 
            type="number" 
            min="1" 
            max="120" 
            required 
            value={age}
            onChange={(e) => setAge(e.target.value ? parseInt(e.target.value) : '')}
            className="w-full px-5 py-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-[#1A56DB] focus:bg-white transition-all outline-none text-lg font-bold"
            placeholder="Enter your age"
          />
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Voter Registration Status</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setIsRegistered(true)}
              className={`px-6 py-4 rounded-xl border font-bold transition-all text-sm uppercase tracking-wide ${isRegistered === true ? 'border-[#1A56DB] bg-blue-50 text-[#1A56DB]' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-400'}`}
            >
              Registered
            </button>
            <button
              type="button"
              onClick={() => setIsRegistered(false)}
              className={`px-6 py-4 rounded-xl border font-bold transition-all text-sm uppercase tracking-wide ${isRegistered === false ? 'border-[#1A56DB] bg-blue-50 text-[#1A56DB]' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-400'}`}
            >
              Not Yet
            </button>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={age === '' || isRegistered === null}
          className="w-full py-5 bg-[#111827] text-white rounded-xl font-bold text-sm uppercase tracking-[0.2em] hover:bg-black transition-all shadow-lg shadow-gray-200 disabled:opacity-30 disabled:shadow-none"
        >
          Check Veracity
        </button>
      </form>

      {message && (
        <div className={`mt-10 p-6 rounded-xl border ${
          message.type === 'success' ? 'bg-green-50 border-green-100 text-green-700' : 
          'bg-blue-50 border-blue-100 text-[#1A56DB]'
        }`}>
          <div className="flex items-center gap-3">
             <div className={`w-2 h-2 rounded-full ${message.type === 'success' ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`}></div>
             <p className="font-bold text-sm uppercase tracking-tight">{message.text}</p>
          </div>
          {message.text.includes('voters.eci.gov.in') && (
            <div className="mt-4">
              <a href="https://voters.eci.gov.in" target="_blank" rel="noopener noreferrer" className="inline-block px-5 py-2.5 bg-[#111827] text-white rounded-lg text-[10px] font-black uppercase tracking-widest">Visit Official Portal</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Stage1_Eligibility;
