'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import type { Candidate } from "@/lib/types";

type CandidateDetailsDialogProps = {
  candidate: Candidate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CandidateDetailsDialog({ candidate, open, onOpenChange }: CandidateDetailsDialogProps) {
  if (!candidate) return null;

  const getDifficultyBadge = (difficulty: 'easy' | 'medium' | 'hard') => {
    switch (difficulty) {
      case 'easy':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Easy</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Medium</Badge>;
      case 'hard':
        return <Badge variant="secondary" className="bg-red-100 text-red-800">Hard</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">{candidate.name}</DialogTitle>
          <DialogDescription>
            {candidate.email} &middot; {candidate.phone}
          </DialogDescription>
          <div className="flex items-center space-x-4 pt-2">
            <div className="text-lg font-semibold">Score: <span className="text-primary">{candidate.score}/100</span></div>
          </div>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">AI Summary</h3>
              <p className="text-muted-foreground bg-secondary/50 p-4 rounded-md">{candidate.summary || "No summary available."}</p>
            </div>
            <Separator />
            <div>
              <h3 className="text-lg font-semibold mb-4">Interview Transcript</h3>
              <div className="space-y-6">
                {candidate.answers.map((answer, index) => (
                  <div key={index} className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-md">Question {index + 1}</h4>
                      <div className="flex items-center gap-2">
                        {getDifficultyBadge(answer.difficulty)}
                        <span className="text-sm text-muted-foreground">
                          {answer.timeTakenSeconds}s / {answer.maxResponseTime}s
                        </span>
                      </div>
                    </div>
                    <p className="text-muted-foreground pl-4 border-l-2">{answer.question}</p>
                    <p className="bg-card p-4 rounded-md border">{answer.answer || "No answer provided."}</p>
                  </div>
                ))}
                {candidate.answers.length === 0 && <p className="text-muted-foreground">No questions were answered.</p>}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
