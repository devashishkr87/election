import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, Sliders, ChevronDown, User, FileText, Scale, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Candidate {
  id: string;
  name: string;
  party: string;
  constituency: string;
  state: string;
  education: string;
  criminal_cases: number;
  assets: number;
  scores?: {
    economy: number;
    education: number;
    healthcare: number;
    environment: number;
  }
}

const indianStates = ["Maharashtra", "Karnataka"];
const constituenciesByState: Record<string, string[]> = {
  "Maharashtra": ["Mumbai South", "Pune"],
  "Karnataka": ["Bangalore Central", "Mysore"]
};

const Dashboard: React.FC = () => {
  const [state, setState] = useState("");
  const [constituency, setConstituency] = useState("");
  const [priorities, setPriorities] = useState({
    economy: 3,
    education: 3,
    healthcare: 3,
    environment: 3
  });
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchCandidates = async () => {
    if (!state || !constituency) return;
    setLoading(true);
    setHasSearched(true);
    try {
      // 1. Get candidates
      const q = query(collection(db, "candidates"), 
        where("state", "==", state), 
        where("constituency", "==", constituency)
      );
      const snap = await getDocs(q);
      const cands: Candidate[] = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Candidate));

      // 2. Get scores for each candidate
      const finalCands = await Promise.all(cands.map(async (c) => {
        const pq = query(collection(db, "candidatePositions"), where("candidateId", "==", c.id));
        const psnap = await getDocs(pq);
        const pdata = psnap.docs[0]?.data();
        return { ...c, scores: pdata?.scores };
      }));

      setCandidates(finalCands);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMatchScore = (candScores: any) => {
    if (!candScores) return 0;
    const userWeights = priorities;
    let numerator = 0;
    let denominator = 0;

    Object.keys(userWeights).forEach((key) => {
      const k = key as keyof typeof userWeights;
      numerator += userWeights[k] * candScores[k];
      denominator += userWeights[k] * 5;
    });

    return Math.round((numerator / denominator) * 100);
  };

  const formatCurrency = (lakhs: number) => {
    if (lakhs >= 100) {
      return `₹${(lakhs / 100).toFixed(2)} Crore`;
    }
    return `₹${lakhs} Lakh`;
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="bg-white rounded-2xl p-6 sm:p-10 border border-gray-200">
        <div className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] mb-3 tracking-tight">Match My Vote</h2>
          <p className="text-gray-500 text-base sm:text-lg font-medium">Compare candidates based on YOUR priorities. Science-backed voting.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Left: Inputs */}
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Election State</label>
                <div className="relative">
                  <select 
                    value={state}
                    onChange={(e) => { setState(e.target.value); setConstituency(""); }}
                    className="w-full pl-5 pr-10 py-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-[#1A56DB] appearance-none font-bold text-gray-700 outline-none transition-all"
                  >
                    <option value="">Select State</option>
                    {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Area/Constituency</label>
                <div className="relative">
                  <select 
                    value={constituency}
                    onChange={(e) => setConstituency(e.target.value)}
                    disabled={!state}
                    className="w-full pl-5 pr-10 py-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-[#1A56DB] appearance-none font-bold text-gray-700 outline-none disabled:opacity-50 transition-all"
                  >
                    <option value="">Select Area</option>
                    {state && constituenciesByState[state].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <button 
              onClick={fetchCandidates}
              disabled={!state || !constituency || loading}
              className="w-full py-5 bg-[#111827] text-white rounded-xl font-bold uppercase tracking-[0.2em] text-sm shadow-xl shadow-gray-200 hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-5 h-5" /> Analyze Pool</>}
            </button>
          </div>

          {/* Right: Sliders */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest mb-6">
              <Sliders className="w-4 h-4" /> Personal Weights
            </h3>
            {Object.entries(priorities).map(([key, val]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-tight">
                  <label className="text-gray-500">{key}</label>
                  <span className="text-gray-900">Level {val}</span>
                </div>
                <input 
                  type="range" min="1" max="5" step="1" 
                  value={val}
                  onChange={(e) => setPriorities(prev => ({ ...prev, [key]: parseInt(e.target.value) }))}
                  className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#1A56DB]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <AnimatePresence>
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[1, 2].map(i => (
                <div key={i} className="bg-white rounded-2xl p-8 h-96 animate-pulse border border-gray-200" />
              ))}
            </div>
          ) : hasSearched && candidates.length > 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {candidates.map((cand) => {
                const score = calculateMatchScore(cand.scores);
                return (
                  <div key={cand.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col group hover:border-[#1A56DB] transition-all">
                    <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 relative">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center text-3xl">
                        👤
                      </div>
                      <div className="flex-1 min-w-0 pr-16 sm:pr-20">
                        <div className="mb-4">
                          <h3 className="text-xl font-bold text-gray-900 tracking-tight break-words">{cand.name}</h3>
                          <p className="text-sm text-blue-600 font-bold uppercase tracking-wider truncate">{cand.party}</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-4">
                           <div className="min-w-0">
                              <span className="text-[9px] font-black text-gray-400 uppercase block tracking-widest mb-0.5">Education</span>
                              <span className="text-xs font-bold text-gray-800 break-words">{cand.education}</span>
                           </div>
                           <div className="sm:text-right">
                              <span className="text-[9px] font-black text-gray-400 uppercase block tracking-widest mb-0.5">Assets</span>
                              <span className="text-xs font-bold text-gray-800">{formatCurrency(cand.assets)}</span>
                           </div>
                           <div className="col-span-1 sm:col-span-2">
                              <span className="text-[9px] font-black text-gray-400 uppercase block tracking-widest mb-0.5">Criminal Record</span>
                              <span className={`text-xs font-bold ${cand.criminal_cases > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {cand.criminal_cases === 0 ? "Verified Clean Record" : `${cand.criminal_cases} Cases Pending`}
                              </span>
                           </div>
                        </div>
                      </div>
                      <div className="absolute top-6 sm:top-8 right-6 sm:right-8 text-right">
                        <div className="text-2xl sm:text-3xl font-black text-[#1A56DB] tracking-tighter leading-none">{score}%</div>
                        <div className="text-[8px] font-bold text-gray-400 uppercase tracking-tight mt-1">Match</div>
                      </div>
                    </div>

                    <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-gray-50 flex-grow">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">Policy Alignment Breakdown</p>
                        <div className="space-y-4">
                          {Object.entries(cand.scores || {}).map(([key, val]) => (
                            <div key={key}>
                              <div className="flex justify-between text-[11px] font-bold mb-1.5 uppercase tracking-wide">
                                <span className="text-gray-600">{key}</span>
                                <span className="text-[#1A56DB]">{(val as number) * 20}% Match</span>
                              </div>
                              <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(val as number) * 20}%` }}
                                  className="bg-[#1A56DB] h-full"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                    </div>

                    <button className="w-full py-5 bg-[#1A56DB] text-white font-bold tracking-[0.15em] uppercase text-xs hover:bg-blue-700 transition-all">
                      Read Full Manifesto
                    </button>
                  </div>
                );
              })}
            </motion.div>
          ) : hasSearched ? (
            <div className="bg-white rounded-2xl p-16 text-center border-2 border-dashed border-gray-200">
              <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No records found for this constituency</p>
            </div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Dashboard;
