'use client';

import { useEffect, useState } from "react";
import { Header } from "./components/header";
import { InterviewProvider, useInterviewState, useInterviewDispatch } from "@/contexts/interview-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IntervieweeView } from "./components/interviewee-view";
import { InterviewerDashboard } from "./components/interviewer-dashboard";
import { WelcomeBackModal } from "./components/welcome-back-modal";

function AppContent() {
  const { candidates, currentCandidateId, activeTab: globalActiveTab } = useInterviewState();
  const dispatch = useInterviewDispatch();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  // Local state for tabs to prevent hydration mismatch
  const [localActiveTab, setLocalActiveTab] = useState<'interviewee' | 'interviewer'>(globalActiveTab);

  useEffect(() => {
    // This effect should only run once on mount to check for an in-progress interview from a previous session.
    const unfinishedInterview = candidates.find(c => c.id === currentCandidateId && c.status !== 'completed');

    if (unfinishedInterview) {
      setShowWelcomeModal(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Sync local tab state with global state after client-side hydration
    setLocalActiveTab(globalActiveTab);
  }, [globalActiveTab]);


  const handleTabChange = (value: string) => {
    const newTab = value as 'interviewee' | 'interviewer';
    // setLocalActiveTab(newTab); // No longer needed, will be handled by useEffect
    dispatch({ type: 'SET_ACTIVE_TAB', payload: newTab });
  };
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs value={localActiveTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
              <TabsTrigger value="interviewee">Interviewee</TabsTrigger>
              <TabsTrigger value="interviewer">Interviewer</TabsTrigger>
            </TabsList>
            <TabsContent value="interviewee">
              <IntervieweeView />
            </TabsContent>
            <TabsContent value="interviewer">
              <InterviewerDashboard />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <WelcomeBackModal open={showWelcomeModal} onOpenChange={setShowWelcomeModal} />
    </div>
  );
}


export default function Home() {
  return (
    <InterviewProvider>
      <AppContent />
    </InterviewProvider>
  );
}
