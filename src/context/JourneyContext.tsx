import React, { createContext, useContext, useState, useEffect } from 'react';

interface JourneyState {
  stage: 1 | 2 | 3 | 4; // 4 is the dashboard
  eligibility: {
    age: number | null;
    isRegistered: boolean | null;
    isEligible: boolean;
  };
  educationComplete: boolean;
  voteConfirmed: {
    candidateId: string | null;
    candidateName: string | null;
    party: string | null;
    timestamp: string | null;
  } | null;
}

interface JourneyContextType {
  state: JourneyState;
  setEligibility: (age: number, isRegistered: boolean) => void;
  completeEducation: () => void;
  completeResearch: () => void;
  confirmVote: (vote: NonNullable<JourneyState['voteConfirmed']>) => void;
  resetJourney: () => void;
  prevStage: () => void;
}

const initialState: JourneyState = {
  stage: 1,
  eligibility: { age: null, isRegistered: null, isEligible: false },
  educationComplete: false,
  voteConfirmed: null,
};

const JourneyContext = createContext<JourneyContextType | undefined>(undefined);

export const JourneyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<JourneyState>(initialState);

  // Persistence (optional but good for journey)
  useEffect(() => {
    const saved = localStorage.getItem('civicpulse_journey');
    if (saved) {
      setState(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('civicpulse_journey', JSON.stringify(state));
  }, [state]);

  const setEligibility = (age: number, isRegistered: boolean) => {
    const isEligible = age >= 18;
    setState(prev => ({
      ...prev,
      eligibility: { age, isRegistered, isEligible },
      stage: isEligible && isRegistered ? 2 : prev.stage
    }));
  };

  const completeEducation = () => {
    setState(prev => ({ ...prev, educationComplete: true, stage: 3 }));
  };

  const completeResearch = () => {
    setState(prev => ({ ...prev, stage: 4 }));
  };

  const confirmVote = (vote: NonNullable<JourneyState['voteConfirmed']>) => {
    setState(prev => ({ ...prev, voteConfirmed: vote }));
  };

  const resetJourney = () => {
    setState(initialState);
  };

  const prevStage = () => {
    setState(prev => ({
      ...prev,
      stage: Math.max(1, prev.stage - 1) as 1 | 2 | 3 | 4
    }));
  };

  return (
    <JourneyContext.Provider value={{ state, setEligibility, completeEducation, completeResearch, confirmVote, resetJourney, prevStage }}>
      {children}
    </JourneyContext.Provider>
  );
};

export const useJourney = () => {
  const context = useContext(JourneyContext);
  if (!context) throw new Error('useJourney must be used within a JourneyProvider');
  return context;
};
