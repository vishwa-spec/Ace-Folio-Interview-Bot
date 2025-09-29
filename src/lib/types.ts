export interface Answer {
  question: string;
  answer: string;
  timeTakenSeconds: number;
  difficulty: 'easy' | 'medium' | 'hard';
  maxResponseTime: number;
}

export interface InterviewQuestion {
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  maxResponseTime: number;
}

export interface Candidate {
  id: string; // uuid
  name: string;
  email: string;
  phone: string;
  resumeFilename?: string;
  questions: InterviewQuestion[];
  answers: Answer[];
  score: number;
  summary: string;
  status: 'pending-info' | 'interviewing' | 'completed';
  currentQuestionIndex: number;
  createdAt: number; // timestamp
}

export interface AppState {
  candidates: Candidate[];
  currentCandidateId: string | null;
  activeTab: 'interviewee' | 'interviewer';
}

export type Action =
  | { type: 'START_NEW_INTERVIEW' }
  | { type: 'UPDATE_CANDIDATE_INFO'; payload: { name: string; email: string; phone: string; resumeFilename?: string; } }
  | { type: 'SET_QUESTIONS'; payload: InterviewQuestion[] }
  | { type: 'SUBMIT_ANSWER'; payload: { answer: string; timeTakenSeconds: number } }
  | { type: 'SET_SUMMARY_AND_SCORE'; payload: { summary: string; score: number } }
  | { type: 'RESET_CURRENT_INTERVIEW' }
  | { type: 'SET_ACTIVE_TAB'; payload: 'interviewee' | 'interviewer' }
  | { type: 'DELETE_CANDIDATE'; payload: string };
