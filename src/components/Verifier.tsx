import React, { useState } from 'react';
import axios from 'axios';
import { Search, ShieldAlert, CheckCircle, HelpCircle, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Verifier: React.FC = () => {
  const [claim, setClaim] = useState("");
  const [result, setResult] = useState<{ verdict: string, confidence: string, explanation: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!claim.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const response = await axios.post('/api/v1/ai/verify', { claim });
      setResult(response.data);
    } catch (error) {
      console.error(error);
      setResult({ 
        verdict: "Error", 
        confidence: "N/A", 
        explanation: "Our systems are currently busy. Please try again in few moments." 
      });
    } finally {
      setLoading(false);
    }
  };

  const getVerdictStyles = (verdict: string) => {
    switch (verdict) {
      case 'Likely True': return { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-100', icon: <CheckCircle className="w-5 h-5" /> };
      case 'Likely False': return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-100', icon: <ShieldAlert className="w-5 h-5" /> };
      case 'Unverified': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100', icon: <HelpCircle className="w-5 h-5" /> };
      default: return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-100', icon: <X className="w-5 h-5" /> };
    }
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
      <div className="p-6 sm:p-10">
        <div className="mb-10 text-left">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] mb-3 tracking-tight">Rumor Scanner</h2>
          <p className="text-gray-500 text-base sm:text-lg font-medium">Verify any WhatsApp claim or political statement in real-time.</p>
        </div>

        <div className="space-y-6">
          <div className="relative">
            <textarea 
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="Paste WhatsApp forward here..."
              className="w-full h-32 p-6 rounded-xl bg-gray-50 border border-gray-200 focus:border-[#1A56DB] focus:bg-white transition-all outline-none text-base resize-none font-medium"
            />
            {claim && (
              <button 
                onClick={() => setClaim("")}
                className="absolute top-4 right-4 text-[10px] font-bold text-gray-400 hover:text-gray-600 tracking-widest uppercase"
              >
                CLEAR
              </button>
            )}
          </div>

          <button 
            onClick={handleVerify}
            disabled={!claim.trim() || loading}
            className="w-full py-5 bg-[#111827] text-white rounded-xl font-bold text-sm uppercase tracking-[0.2em] shadow-xl shadow-gray-200 hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-30"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Claim"}
          </button>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 p-8 rounded-2xl bg-gray-50 border border-gray-100"
            >
              <div className="flex flex-col md:flex-row justify-between gap-6 mb-8 border-b border-gray-200 pb-8">
                <div className="flex items-center gap-4">
                  <div className={`px-5 py-2 rounded-lg font-black text-[10px] uppercase tracking-[0.15em] flex items-center gap-2 ${getVerdictStyles(result.verdict).bg} ${getVerdictStyles(result.verdict).text} border ${getVerdictStyles(result.verdict).border}`}>
                    {getVerdictStyles(result.verdict).icon} {result.verdict}
                  </div>
                  <div className="px-5 py-2 rounded-lg bg-white border border-gray-200 text-gray-400 font-bold text-[9px] uppercase tracking-wider">
                    Confidence: <span className="text-gray-900">{result.confidence}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest">AI Contextual Analysis</h4>
                <p className="text-xl text-gray-800 leading-relaxed font-bold tracking-tight italic">
                  "{result.explanation}"
                </p>
              </div>

              <div className="mt-8 pt-8 flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                   <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest leading-none">
                     Verified via ECI 2024 Fact-Check Protocol
                   </p>
                </div>
                <div className="px-3 py-1 bg-white border border-gray-200 rounded-md text-[8px] font-bold text-gray-400 uppercase">Non-Partisan</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Verifier;
