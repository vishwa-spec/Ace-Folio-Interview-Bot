'use client';

import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { AppState, Action, Candidate, InterviewQuestion } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

const initialState: AppState = {
  candidates: [],
  currentCandidateId: null,
  activeTab: 'interviewee',
};

const reducer = (state: AppState, action: Action): AppState => {
  const currentCandidate = state.candidates.find(c => c.id === state.currentCandidateId);

  switch (action.type) {
    case 'START_NEW_INTERVIEW': {
      const newCandidate: Candidate = {
        id: uuidv4(),
        name: '',
        email: '',
        phone: '',
        questions: [],
        answers: [],
        score: 0,
        summary: '',
        status: 'pending-info',
        currentQuestionIndex: 0,
        createdAt: Date.now(),
      };
      return {
        ...state,
        candidates: [...state.candidates, newCandidate],
        currentCandidateId: newCandidate.id,
        activeTab: 'interviewee',
      };
    }
    case 'UPDATE_CANDIDATE_INFO': {
      if (!currentCandidate) return state;
      const updatedCandidate = { 
        ...currentCandidate, 
        ...action.payload,
      };
      return {
        ...state,
        candidates: state.candidates.map(c =>
          c.id === state.currentCandidateId ? updatedCandidate : c
        ),
      };
    }
    case 'SET_QUESTIONS': {
        if (!currentCandidate) return state;
        const updatedCandidate: Candidate = {
            ...currentCandidate,
            questions: action.payload,
            status: 'interviewing',
        };
        return {
            ...state,
            candidates: state.candidates.map(c => (c.id === state.currentCandidateId ? updatedCandidate : c)),
        };
    }
    case 'SUBMIT_ANSWER': {
        if (!currentCandidate || currentCandidate.status !== 'interviewing') return state;
        
        const currentQuestion = currentCandidate.questions[currentCandidate.currentQuestionIndex];
        const newAnswer = {
            ...currentQuestion,
            answer: action.payload.answer,
            timeTakenSeconds: action.payload.timeTakenSeconds,
        };

        const updatedCandidate: Candidate = {
            ...currentCandidate,
            answers: [...currentCandidate.answers, newAnswer],
            currentQuestionIndex: currentCandidate.currentQuestionIndex + 1,
        };

        return {
            ...state,
            candidates: state.candidates.map(c => c.id === state.currentCandidateId ? updatedCandidate : c),
        };
    }
    case 'SET_SUMMARY_AND_SCORE': {
        if (!currentCandidate) return state;
        const updatedCandidate: Candidate = {
            ...currentCandidate,
            summary: action.payload.summary,
            score: action.payload.score,
            status: 'completed',
        };
        return {
            ...state,
            candidates: state.candidates.map(c => c.id === state.currentCandidateId ? updatedCandidate : c),
            currentCandidateId: null,
        };
    }
    case 'RESET_CURRENT_INTERVIEW': {
        if (!currentCandidate) return state;
        // If info was never filled, remove candidate. Otherwise, keep them.
        if (currentCandidate.name === '' && currentCandidate.email === '') {
            return {
                ...state,
                candidates: state.candidates.filter(c => c.id !== state.currentCandidateId),
                currentCandidateId: null,
            };
        }
        return {
            ...state,
            currentCandidateId: null,
        };
    }
    case 'SET_ACTIVE_TAB':
        return { ...state, activeTab: action.payload };

    case 'DELETE_CANDIDATE':
        return {
            ...state,
            candidates: state.candidates.filter(c => c.id !== action.payload),
        };

    default:
      return state;
  }
};

const AppStateContext = createContext<AppState>(initialState);
const AppDispatchContext = createContext<React.Dispatch<Action>>(() => null);


// This is a workaround to make uuid work in client components.
const useV4 = () => {
  const [id, setId] = React.useState('');
  useEffect(() => {
    try {
        const { v4: uuidv4 } = require('uuid');
        setId(uuidv4());
    } catch (e) {
        // A simple fallback
        const random = () => Math.random().toString(36).substring(2);
        setId(random() + random());
    }
  }, []);
  return id;
};

// We need a wrapper to ensure uuid is available on the client.
const ClientOnlyStateProvider = ({ children }: { children: ReactNode }) => {
    const isClient = typeof window !== 'undefined';
    
    const [state, dispatch] = useReducer(reducer, initialState, (initial) => {
        if (!isClient) {
            return initial;
        }
        try {
            const item = window.localStorage.getItem('acefolio-store');
            return item ? JSON.parse(item) : initial;
        } catch (error) {
            console.error(error);
            return initial;
        }
    });

    useEffect(() => {
        if(isClient) {
            window.localStorage.setItem('acefolio-store', JSON.stringify(state));
        }
    }, [state, isClient]);

    if (!isClient) {
        return null; // Or a loading spinner
    }

    return (
        <AppStateContext.Provider value={state}>
            <AppDispatchContext.Provider value={dispatch}>
                {children}
            </AppDispatchContext.Provider>
        </AppStateContext.Provider>
    );
};

export function InterviewProvider({ children }: { children: ReactNode }) {
    return <ClientOnlyStateProvider>{children}</ClientOnlyStateProvider>
}

export const useInterviewState = () => useContext(AppStateContext);
export const useInterviewDispatch = () => useContext(AppDispatchContext);
