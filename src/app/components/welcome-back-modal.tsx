'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useInterviewDispatch } from "@/contexts/interview-store";

type WelcomeBackModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function WelcomeBackModal({ open, onOpenChange }: WelcomeBackModalProps) {
  const dispatch = useInterviewDispatch();

  const handleStartOver = () => {
    dispatch({ type: 'RESET_CURRENT_INTERVIEW' });
    dispatch({ type: 'START_NEW_INTERVIEW' });
    onOpenChange(false);
  };

  const handleContinue = () => {
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Welcome Back!</AlertDialogTitle>
          <AlertDialogDescription>
            You have an interview in progress. Would you like to continue where you left off or start a new one?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleStartOver}>Start Over</AlertDialogCancel>
          <AlertDialogAction onClick={handleContinue}>Continue Interview</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
