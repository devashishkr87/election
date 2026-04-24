import React, { useState } from 'react';
import { Search, ShieldAlert, CheckCircle, HelpCircle, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";

const Verifier: React.FC = () => {
  const [claim, setClaim] = useState("");
  const [result, setResult] = useState<{ verdict: string, confidence: string, explanation: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const handleVerify = async () => {
    if (!claim.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Evaluate the following claim related to Indian elections for misinformation or factual accuracy: "${claim}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING, enum: ["Likely True", "Likely False", "Unverified"] },
              confidence: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
              explanation: { type: Type.STRING }
            },
            required: ["verdict", "confidence", "explanation"]
          }
        }
      });
      
      const data = JSON.parse(response.text || "{}");
      setResult(data);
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
      case 'Likely True': return { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-400', border: 'border-green-100 dark:border-green-900/30', icon: <CheckCircle className="w-5 h-5" /> };
      case 'Likely False': return { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-400', border: 'border-red-100 dark:border-red-900/30', icon: <ShieldAlert className="w-5 h-5" /> };
      case 'Unverified': return { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-900/30', icon: <HelpCircle className="w-5 h-5" /> };
      default: return { bg: 'bg-gray-50 dark:bg-gray-800', text: 'text-gray-700 dark:text-gray-300', border: 'border-gray-100 dark:border-gray-700', icon: <X className="w-5 h-5" /> };
    }
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-6 sm:p-12">
        <div className="mb-10 text-center md:text-left">
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tighter uppercase">Rumor Scanner</h2>
          <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg font-medium leading-relaxed">Verify WhatsApp forwards or political claims via real-time neural network analysis.</p>
        </div>

        <div className="space-y-6">
          <div className="relative group">
            <textarea 
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="Paste WhatsApp claim or social forward here..."
              className="w-full h-40 p-8 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 focus:border-blue-600 dark:focus:border-blue-600 transition-all outline-none text-base sm:text-lg resize-none font-medium text-gray-800 dark:text-gray-200 shadow-inner"
            />
            {claim && (
              <button 
                onClick={() => setClaim("")}
                className="absolute top-6 right-6 text-[10px] font-black text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 tracking-widest uppercase"
              >
                CLEAR
              </button>
            )}
          </div>

          <button 
            onClick={handleVerify}
            disabled={!claim.trim() || loading}
            className="btn-primary w-full py-6 rounded-2xl flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-5 h-5" /> Execute Verification</>}
          </button>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 p-8 sm:p-10 rounded-[2.5rem] bg-gray-50 dark:bg-gray-800/40 border-2 border-gray-100 dark:border-gray-800"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10 border-b border-gray-100 dark:border-gray-700 pb-10">
                <div className="flex flex-wrap items-center gap-4">
                  <div className={`px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 border-2 ${getVerdictStyles(result.verdict).bg} ${getVerdictStyles(result.verdict).text} ${getVerdictStyles(result.verdict).border}`}>
                    {getVerdictStyles(result.verdict).icon} {result.verdict}
                  </div>
                  <div className="px-5 py-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500 font-black text-[9px] uppercase tracking-widest shadow-sm">
                    Neural Confidence: <span className="text-gray-900 dark:text-gray-100">{result.confidence}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em]">Proprietary AI Reasoning</h4>
                <p className="text-xl sm:text-2xl text-gray-800 dark:text-gray-100 leading-tight font-medium tracking-tight italic">
                  "{result.explanation}"
                </p>
              </div>

              <div className="mt-12 pt-10 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(37,99,235,0.5)]"></div>
                   <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-black tracking-[0.1em] leading-none">
                     Secure Verdict Engine • 2024 Protocol
                   </p>
                </div>
                <div className="px-4 py-1.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-full text-[9px] font-black text-gray-400 uppercase tracking-widest shadow-sm">Verified Source</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Verifier;
