import React, { useState, useEffect } from 'react';
import { useJourney } from '../context/JourneyContext';
import { collection, query, where, getDocs, setDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, Sliders, ChevronDown, User, FileText, Scale, Loader2, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Candidate {
  id: string;
  name: string;
  party: string;
  constituency: string;
  state: string;
  education: string;
  experience: string;
  criminal_cases: number;
  assets: number;
  manifestoSummary?: string;
  manifestoSectors?: {
    economy: string;
    education: string;
    healthcare: string;
    environment: string;
  };
  scores?: {
    economy: number;
    education: number;
    healthcare: number;
    environment: number;
    integrity?: number;
    transparency?: number;
  }
}

const indianStates = ["Uttar Pradesh", "Kerala", "Delhi", "Maharashtra", "West Bengal"];
const constituenciesByState: Record<string, string[]> = {
  "Uttar Pradesh": ["Varanasi", "Rae Bareli", "Lucknow"],
  "Kerala": ["Wayanad", "Thiruvananthapuram"],
  "Delhi": ["New Delhi", "Chandni Chowk"],
  "Maharashtra": ["Mumbai South", "Nagpur", "Pune"],
  "West Bengal": ["Kolkata South", "Darjeeling"]
};

const Dashboard: React.FC = () => {
  const [state, setState] = useState("");
  const [constituency, setConstituency] = useState("");
  const [activeTab, setActiveTab] = useState<keyof NonNullable<Candidate['manifestoSectors']>>('economy');
  const [priorities, setPriorities] = useState({
    economy: 3,
    education: 3,
    healthcare: 3,
    environment: 3,
    integrity: 3,
    transparency: 3
  });
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeManifesto, setActiveManifesto] = useState<Candidate | null>(null);

  const { completeResearch } = useJourney();

  const getIntegrityScore = (cases: number) => {
    if (cases === 0) return 5;
    if (cases === 1) return 4;
    if (cases <= 3) return 3;
    if (cases <= 5) return 2;
    return 1;
  };

  const getTransparencyScore = (assetsLakhs: number) => {
    if (assetsLakhs < 100) return 5;
    if (assetsLakhs < 1000) return 4;
    if (assetsLakhs < 5000) return 3;
    if (assetsLakhs < 10000) return 2;
    return 1;
  };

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
        
        // Nuanced breakdown includes static data converted to scores
        const extendedScores = {
          ...pdata?.scores,
          integrity: getIntegrityScore(c.criminal_cases),
          transparency: getTransparencyScore(c.assets)
        };

        return { ...c, scores: extendedScores };
      }));

      setCandidates(finalCands);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const seedData = async () => {
    setLoading(true);
    try {
      const { doc, setDoc, collection, addDoc } = await import('firebase/firestore');
      
      const seedCandidates = [
        { 
          name: "Narendra Modi", 
          party: "BJP (NDA)", 
          state: "Uttar Pradesh", 
          constituency: "Varanasi", 
          education: "Masters in Political Science", 
          experience: "Chief Minister (2001-14), Prime Minister (2014-Present)",
          criminal_cases: 0, 
          assets: 302, 
          manifestoSummary: "The 'Viksit Bharat' vision aims for a developed India by 2047.",
          manifestoSectors: {
            economy: "Transformation into a Global Manufacturing Hub, focus on Gati Shakti (Infra), and reaching $5 Trillion GDP through digital public infrastructure.",
            education: "Implementation of New Education Policy (NEP), focus on vocational training, and setting up thousands of PM-SHRI schools.",
            healthcare: "Universal health coverage via Ayushman Bharat, expansion of Jan Aushadhi Kendras for affordable medicine, and strengthening AIIMS network.",
            environment: "Goal of Net Zero by 2070, focus on Green Hydrogen Mission, and leading the International Solar Alliance."
          },
          scores: { economy: 5, education: 4, healthcare: 4, environment: 3 } 
        },
        { 
          name: "Rahul Gandhi", 
          party: "INC (INDIA)", 
          state: "Kerala", 
          constituency: "Wayanad", 
          education: "M.Phil (Cambridge)", 
          experience: "Member of Parliament (2004-Present)",
          criminal_cases: 1, 
          assets: 2000, 
          manifestoSummary: "The 'Nyay' Patra promises justice across five pillars for social equity.",
          manifestoSectors: {
            economy: "Mahalakshmi scheme (₹1 Lakh/year to poor women), legal MSP for farmers, and apprenticeship rights for youth.",
            education: "Focus on constitutional values in curriculum, increasing scholarships for SC/ST/OBC, and standardizing quality in state schools.",
            healthcare: "Right to Health Act, doubling healthcare expenditure to 3% of GDP, and universal free diagnostics and medicines in public hospitals.",
            environment: "Establishment of a high-level Green Transition Fund and focus on sustainable urban planning with clean air targets."
          },
          scores: { economy: 3, education: 5, healthcare: 5, environment: 4 } 
        },
        { 
          name: "Arvind Kejriwal", 
          party: "AAP (INDIA)", 
          state: "Delhi", 
          constituency: "New Delhi", 
          education: "B.Tech (IIT Kharagpur)", 
          experience: "IRS Officer, RTI Activist, Chief Minister of Delhi (2015-Present)",
          criminal_cases: 2, 
          assets: 344, 
          manifestoSummary: "Focus on 'Delhi Model' of governance: education, healthcare, and utilities.",
          manifestoSectors: {
            economy: "Focus on MSMEs, simplifying business regulation, and boosting employment through green energy projects.",
            education: "Expansion of excellence schools, entrepreneurship mindset curriculum, and free higher education for top performers.",
            healthcare: "Universal scale Mohalla Clinics, free diagnostics, and a three-tier public health system (Mohalla, Polyclinic, Hospital).",
            environment: "Tree plantation drives, strict air quality monitoring, and 100% electric bus conversion by 2025."
          },
          scores: { economy: 4, education: 5, healthcare: 5, environment: 3 } 
        },
        { 
          name: "Shashi Tharoor", 
          party: "INC (INDIA)", 
          state: "Kerala", 
          constituency: "Thiruvananthapuram", 
          education: "Ph.D (Tufts)", 
          experience: "Under-Secretary-General UN, MP (2009-Present), Author",
          criminal_cases: 0, 
          assets: 5500, 
          manifestoSummary: "Emphasis on global diplomacy, intellectual capital, and urban development.",
          manifestoSectors: {
            economy: "Promoting knowledge-based industries, IT exports, and urban micro-infrastructure for Thiruvananthapuram.",
            education: "Globalizing Indian universities, digital literacy for rural Kerala, and vocational integration.",
            healthcare: "Strengthening public-private health partnerships and specialized cancer care units in southern Kerala.",
            environment: "Coastal protection against climate change, conservation of Western Ghats, and marine ecosystem restoration."
          },
          scores: { economy: 4, education: 5, healthcare: 4, environment: 4 } 
        }
      ];

      for (const cand of seedCandidates) {
        const { scores, ...candData } = cand;
        // Use a consistent ID for idempotency during prototype testing
        const candId = cand.name.toLowerCase().replace(/\s+/g, '-');
        await setDoc(doc(db, "candidates", candId), candData);
        
        await setDoc(doc(db, "candidatePositions", `pos-${candId}`), {
          candidateId: candId,
          scores: scores
        });
      }
      
      await fetchCandidates();
    } catch (err) {
      console.error(err);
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
      const score = candScores[k] || 3;
      numerator += userWeights[k] * score;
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
      <div className="glass-card p-6 sm:p-10">
        <div className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">Match My Vote: GC 2024</h2>
          <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg font-medium leading-relaxed">Compare national candidates based on YOUR priorities. Derived from ECI official archives.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Left: Inputs */}
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Election State</label>
                <div className="relative group">
                  <select 
                    value={state}
                    onChange={(e) => { setState(e.target.value); setConstituency(""); }}
                    className="w-full pl-5 pr-10 py-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 focus:border-blue-600 appearance-none font-bold text-gray-700 dark:text-gray-200 outline-none transition-all cursor-pointer"
                  >
                    <option value="">Select State</option>
                    {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-hover:text-blue-600 pointer-events-none transition-colors" />
                </div>
              </div>
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Area/Constituency</label>
                <div className="relative group">
                  <select 
                    value={constituency}
                    onChange={(e) => setConstituency(e.target.value)}
                    disabled={!state}
                    className="w-full pl-5 pr-10 py-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 focus:border-blue-600 appearance-none font-bold text-gray-700 dark:text-gray-200 outline-none disabled:opacity-30 transition-all cursor-pointer"
                  >
                    <option value="">Select Area</option>
                    {state && constituenciesByState[state].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-hover:text-blue-600 pointer-events-none transition-colors" />
                </div>
              </div>
            </div>

            <button 
              onClick={fetchCandidates}
              disabled={!state || !constituency || loading}
              className="btn-primary w-full flex items-center justify-center gap-3"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-5 h-5" /> Analyze Pool</>}
            </button>
          </div>

          {/* Right: Sliders */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-6">
              <Sliders className="w-4 h-4" /> Personal Weights
            </h3>
            {Object.entries(priorities).map(([key, val]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-tight">
                  <label className="text-gray-500 dark:text-gray-400">{key}</label>
                  <span className="text-gray-900 dark:text-gray-200 font-mono">Level {val}</span>
                </div>
                <input 
                  type="range" min="1" max="5" step="1" 
                  value={val}
                  onChange={(e) => setPriorities(prev => ({ ...prev, [key]: parseInt(e.target.value) }))}
                  className="w-full h-1 bg-gray-100 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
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
                <div key={i} className="glass-card p-8 h-96 animate-pulse" />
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
                  <div key={cand.id} className="glass-card overflow-hidden flex flex-col group hover:ring-2 hover:ring-blue-500/50 transition-all scale-100 hover:scale-[1.02]">
                    <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 relative">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 dark:bg-gray-800 rounded-2xl flex-shrink-0 flex items-center justify-center text-3xl shadow-inner border border-gray-100 dark:border-gray-700">
                        👤
                      </div>
                      <div className="flex-1 min-w-0 pr-16 sm:pr-24">
                        <div className="mb-4">
                          <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight break-words">{cand.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-extrabold rounded uppercase tracking-widest">{cand.party}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          <div className="space-y-1 text-left">
                            <p className="text-[8px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Education</p>
                            <p className="text-[10px] font-black text-gray-700 dark:text-gray-300 truncate">{cand.education}</p>
                          </div>
                          <div className="space-y-1 text-left">
                            <p className="text-[8px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Experience</p>
                            <p className="text-[10px] font-black text-gray-700 dark:text-gray-300 truncate">{cand.experience}</p>
                          </div>
                          <div className="space-y-1 text-left">
                            <p className="text-[8px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Net Worth</p>
                            <p className="text-[10px] font-black text-gray-700 dark:text-gray-300">{formatCurrency(cand.assets)}</p>
                          </div>
                          <div className="space-y-1 text-left">
                            <p className="text-[8px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Legal</p>
                            <p className={`text-[10px] font-black uppercase ${cand.criminal_cases === 0 ? 'text-green-600' : 'text-orange-500'}`}>
                              {cand.criminal_cases === 0 ? 'Clean' : `${cand.criminal_cases} Cases`}
                            </p>
                          </div>
                        </div>

                        <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-800 mb-4">
                          <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2">Manifesto Summary</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                            {cand.manifestoSummary}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                             {cand.manifestoSectors && Object.keys(cand.manifestoSectors).map(sector => (
                               <span key={sector} className="px-2 py-0.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded text-[8px] font-black uppercase tracking-tighter text-gray-400 dark:text-gray-500">
                                 {sector}
                               </span>
                             ))}
                          </div>
                        </div>
                      </div>

                      <div className="absolute top-8 right-8 text-center flex flex-col items-center">
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-100 dark:text-gray-800" />
                            <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * score) / 100} className="text-blue-600 transition-all duration-1000 ease-out" />
                          </svg>
                          <span className="absolute text-sm sm:text-lg font-black text-gray-900 dark:text-white">{score}%</span>
                        </div>
                        <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mt-2">Match</span>
                      </div>
                    </div>

                    <div className="p-8 space-y-10 bg-gray-50/50 dark:bg-gray-800/20 border-t border-gray-100 dark:border-gray-800">
                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                           <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-2">
                             <Sliders className="w-3 h-3" /> Priority Alignment Breakdown
                           </h4>
                           <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">Candidate Score vs Your Priority</span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6">
                          {Object.entries(priorities).map(([key, userWeight]) => {
                            const k = key as keyof typeof cand.scores;
                            const candScore = cand.scores?.[k] || 3;
                            const alignment = (candScore / 5) * 100;
                            
                            return (
                              <div key={key} className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">{key}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-gray-900 dark:text-white">{candScore}/5</span>
                                    <div className="flex gap-0.5">
                                      {[1, 2, 3, 4, 5].map(i => (
                                        <div 
                                          key={i} 
                                          className={`w-1 h-1 rounded-full ${i <= userWeight ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`} 
                                        />
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden relative">
                                  <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${alignment}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className={`h-full rounded-full ${alignment >= 80 ? 'bg-green-500' : alignment >= 60 ? 'bg-blue-600' : 'bg-orange-500'}`}
                                  />
                                  {/* Maker for User Priority Level */}
                                  <div 
                                    className="absolute top-0 bottom-0 w-0.5 bg-gray-900 dark:bg-white z-10 opacity-30"
                                    style={{ left: `${(userWeight / 5) * 100}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <button 
                        onClick={() => setActiveManifesto(cand)}
                        className="w-full py-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-black text-gray-900 dark:text-gray-200 uppercase tracking-[0.2em] hover:border-blue-600 dark:hover:border-blue-600 transition-all flex items-center justify-center gap-2 group/btn shadow-sm"
                      >
                        <FileText className="w-4 h-4 text-blue-600 group-hover/btn:scale-110 transition-transform" /> Read Full Manifesto & Background
                      </button>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          ) : hasSearched && candidates.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-20 text-center space-y-6"
            >
              <div className="w-20 h-20 bg-gray-50 dark:bg-gray-900 rounded-3xl flex items-center justify-center mx-auto border border-gray-100 dark:border-gray-800">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">No Records Indexed</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mx-auto font-medium">Official data for {constituency} hasn't been cached in our environment yet.</p>
              </div>
              <button 
                onClick={seedData}
                className="btn-primary"
              >
                Seed Verified 2024 Data
              </button>
            </motion.div>
          ) : (
            <div className="glass-card p-20 text-center space-y-6 opacity-60 grayscale">
              <div className="w-20 h-20 bg-gray-50 dark:bg-gray-900 rounded-3xl flex items-center justify-center mx-auto border border-gray-100 dark:border-gray-800">
                <Sliders className="w-8 h-8 text-gray-300" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-gray-400 uppercase tracking-widest">Analysis Pending</h3>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Select constituency above</p>
              </div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeManifesto && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveManifesto(null)}
                className="absolute inset-0 bg-[#030712]/80 backdrop-blur-md"
              />
              <motion.div 
                layoutId={`modal-${activeManifesto.id}`}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto relative z-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border-gray-200 dark:border-gray-800"
              >
                <button 
                  onClick={() => setActiveManifesto(null)}
                  className="absolute top-8 right-8 p-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-all"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>

                <div className="p-10 space-y-10">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-gray-50 dark:bg-gray-900 rounded-[2rem] flex items-center justify-center text-4xl shadow-inner border border-gray-100 dark:border-gray-800">👤</div>
                    <div className="space-y-1">
                      <h3 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-none">{activeManifesto.name}</h3>
                      <p className="text-blue-600 dark:text-blue-400 font-black uppercase tracking-[0.2em] text-xs mt-1">{activeManifesto.party}</p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em]">Detailed Manifesto (by Sector)</h4>
                        <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-xl">
                          {(['economy', 'education', 'healthcare', 'environment'] as const).map(tab => (
                            <button
                              key={tab}
                              onClick={() => setActiveTab(tab)}
                              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                            >
                              {tab}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="p-10 bg-gray-50 dark:bg-gray-900/50 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-inner">
                        <p className="text-lg sm:text-xl text-gray-800 dark:text-gray-200 leading-relaxed font-medium tracking-tight whitespace-pre-line">
                          {activeManifesto.manifestoSectors?.[activeTab] || activeManifesto.manifestoSummary || "Official policy details pending ECI validation."}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                       <div className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm">
                          <p className="text-[8px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 text-center">Academic Profile</p>
                          <p className="text-sm font-black text-gray-900 dark:text-white text-center uppercase tracking-tight leading-tight">{activeManifesto.education}</p>
                       </div>
                       <div className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm">
                          <p className="text-[8px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 text-center">Career Track</p>
                          <p className="text-sm font-black text-gray-900 dark:text-white text-center uppercase tracking-tight leading-tight">{activeManifesto.experience || "Public Official"}</p>
                       </div>
                       <div className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm">
                          <p className="text-[8px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 text-center">Declared Assets</p>
                          <p className="text-sm font-black text-gray-900 dark:text-white text-center uppercase tracking-tight leading-tight">{formatCurrency(activeManifesto.assets)}</p>
                       </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveManifesto(null)}
                    className="btn-primary w-full py-6 rounded-2xl"
                  >
                    Return to Comparison
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {hasSearched && candidates.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-16 p-10 bg-[#111827] rounded-3xl text-center text-white shadow-2xl shadow-gray-300 overflow-hidden relative"
          >
            <div className="relative z-10">
              <h3 className="text-2xl font-black mb-2 tracking-tight">Ready to cast your decision?</h3>
              <p className="text-gray-400 text-sm mb-8 max-w-md mx-auto uppercase tracking-[0.1em] font-bold">You have analyzed the candidates. Now experience the voting process.</p>
              <button 
                onClick={completeResearch}
                className="px-12 py-5 bg-[#1A56DB] text-white rounded-xl font-bold uppercase tracking-[0.2em] text-xs hover:bg-blue-600 transition-all flex items-center gap-3 mx-auto shadow-xl"
              >
                Proceed to Virtual Booth <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
