'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useInterviewState, useInterviewDispatch } from '@/contexts/interview-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { generateInterviewQuestions } from '@/ai/flows/generate-interview-questions';
import { summarizeCandidatePerformance } from '@/ai/flows/summarize-candidate-performance';
import { extractResumeInfo } from '@/ai/flows/extract-resume-info';
import { Loader2, PartyPopper, Bot, FileUp, User, Send, Timer, FileQuestion } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email."),
  phone: z.string().min(10, "Please enter a valid phone number."),
});

type UserInfoForm = z.infer<typeof formSchema>;

export function IntervieweeView() {
  const { candidates, currentCandidateId } = useInterviewState();
  const dispatch = useInterviewDispatch();
  const candidate = candidates.find(c => c.id === currentCandidateId);

  const [stage, setStage] = useState<'welcome' | 'info' | 'generating' | 'interview' | 'summarizing' | 'complete'>('welcome');
  const [error, setError] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const form = useForm<UserInfoForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '', phone: '' },
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (candidate) {
      if (candidate.status === 'pending-info') {
        setStage('info');
        // Set form values from candidate data, which might have been extracted from resume
        form.reset({
          name: candidate.name || '',
          email: candidate.email || '',
          phone: candidate.phone || '',
        });
      } else if (candidate.status === 'interviewing' && candidate.questions.length === 0) {
        setStage('generating');
        fetchQuestions();
      } else if (candidate.status === 'interviewing' && candidate.currentQuestionIndex < candidate.questions.length) {
        setStage('interview');
      } else if (candidate.status === 'interviewing' && candidate.currentQuestionIndex >= candidate.questions.length) {
        setStage('summarizing');
        fetchSummary();
      } else if (candidate.status === 'completed') {
        setStage('complete');
      }
    } else {
      setStage('welcome');
    }
  }, [candidate, form]);

  const handleStart = () => {
    dispatch({ type: 'START_NEW_INTERVIEW' });
  };
  
  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && candidate) {
      setIsExtracting(true);
      setError(null);
      dispatch({type: 'UPDATE_CANDIDATE_INFO', payload: { ...candidate, resumeFilename: file.name }});
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const resumeDataUri = reader.result as string;
        try {
          const { name, email, phone } = await extractResumeInfo({ resumeDataUri });
          const updatedInfo: Partial<UserInfoForm> & { resumeFilename?: string } = {};

          if (name) updatedInfo.name = name;
          if (email) updatedInfo.email = email;
          if (phone) updatedInfo.phone = phone;
          if (file.name) updatedInfo.resumeFilename = file.name;
          
          dispatch({ type: 'UPDATE_CANDIDATE_INFO', payload: updatedInfo });
          form.reset({
            name: name || candidate.name,
            email: email || candidate.email,
            phone: phone || candidate.phone,
          });

          if (name && email && phone) {
             onInfoSubmit({name, email, phone});
          }

        } catch (err) {
          setError("Could not extract info from resume. Please fill it out manually.");
        } finally {
          setIsExtracting(false);
        }
      };
      reader.onerror = () => {
        setError("Could not read the resume file. Please try again.");
        setIsExtracting(false);
      }
    }
  }

  const onInfoSubmit: SubmitHandler<UserInfoForm> = (data) => {
    dispatch({ type: 'UPDATE_CANDIDATE_INFO', payload: data });
    setStage('generating');
    fetchQuestions();
  };

  const fetchQuestions = async () => {
    try {
      setError(null);
      const res = await generateInterviewQuestions({
        role: "full-stack (React/Node)",
        easyQuestions: 2,
        mediumQuestions: 2,
        hardQuestions: 2,
      });
      if(res.questions) {
        dispatch({ type: 'SET_QUESTIONS', payload: res.questions });
        setStage('interview');
      } else {
        throw new Error("Failed to generate questions.");
      }
    } catch (e) {
      setError("Sorry, there was an issue setting up the interview. Please try again.");
      setStage('info');
    }
  };
  
  const fetchSummary = async () => {
    if (!candidate || candidate.answers.length === 0) return;
    try {
      const { summary, overallScore } = await summarizeCandidatePerformance({
        candidateName: candidate.name,
        answers: candidate.answers.map(a => ({...a, difficulty: a.difficulty.charAt(0).toUpperCase() + a.difficulty.slice(1) as 'Easy' | 'Medium' | 'Hard'})),
      });
      dispatch({ type: 'SET_SUMMARY_AND_SCORE', payload: { summary, score: overallScore } });
      setStage('complete');
    } catch(e) {
      setError("Sorry, there was an issue generating your performance summary.");
      setStage('summarizing'); // stay on summarizing with error
    }
  };

  if (stage === 'welcome') {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <Card className="w-full max-w-md text-center shadow-2xl">
          <CardHeader>
            <CardTitle className="text-3xl">AI Interview Assistant</CardTitle>
            <CardDescription>Ready to showcase your skills? Let's get started.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">You'll answer 6 questions for a full-stack role. The AI will evaluate your answers and provide a performance summary.</p>
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={handleStart}>Start Interview</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (stage === 'info' && candidate) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] py-8">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader>
            <CardTitle>Tell us about yourself</CardTitle>
            <CardDescription>Start by uploading your resume, or fill out the form manually.</CardDescription>
          </CardHeader>
          <CardContent>
            {error && <Alert variant="destructive" className="mb-4"><AlertTitle>Error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onInfoSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <Button type="button" variant="outline" className="w-full" onClick={handleFileUploadClick} disabled={isExtracting}>
                    {isExtracting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileUp className="mr-2 h-4 w-4" />}
                    {isExtracting ? 'Analyzing Resume...' : 'Upload Resume'}
                  </Button>
                  <Input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.docx,.txt" onChange={handleFileChange} disabled={isExtracting} />
                  {candidate.resumeFilename && !isExtracting && <p className="text-sm text-muted-foreground text-center">Uploaded: {candidate.resumeFilename}</p>}

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">Or fill manually</span>
                    </div>
                  </div>

                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Jane Doe" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input placeholder="jane.doe@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="(123) 456-7890" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" disabled={isExtracting}>Proceed to Interview</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if ((stage === 'generating' || stage === 'summarizing') && candidate) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Card className="w-full max-w-md text-center shadow-2xl p-8">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-lg font-semibold text-muted-foreground">
              {stage === 'generating' ? 'Generating your questions...' : 'Analyzing your performance...'}
            </p>
            <p className="text-sm text-muted-foreground">This may take a moment.</p>
            {error && <Alert variant="destructive" className="mt-4"><AlertTitle>Error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
          </div>
        </Card>
      </div>
    );
  }
  
  if (stage === 'interview' && candidate && candidate.currentQuestionIndex < candidate.questions.length) {
    return <QuestionDisplay />;
  }
  
  if (stage === 'complete' && candidate) {
    return <ResultsDisplay />;
  }

  return null;
}

function QuestionDisplay() {
    const { candidates, currentCandidateId } = useInterviewState();
    const dispatch = useInterviewDispatch();
    const candidate = candidates.find(c => c.id === currentCandidateId);
    
    const [answer, setAnswer] = useState('');
    const question = candidate?.questions[candidate.currentQuestionIndex];

    const [timeLeft, setTimeLeft] = useState(question?.maxResponseTime || 0);
    const startTime = useRef(Date.now());

    useEffect(() => {
        if (!question) return;
        setTimeLeft(question.maxResponseTime);
        startTime.current = Date.now();
    }, [question]);

    const submitAnswer = () => {
        const timeTaken = Math.round((Date.now() - startTime.current) / 1000);
        dispatch({ type: 'SUBMIT_ANSWER', payload: { answer, timeTakenSeconds: Math.min(timeTaken, question?.maxResponseTime || timeTaken) } });
        setAnswer('');
    };

    useEffect(() => {
        if (timeLeft <= 0) {
            submitAnswer();
            return;
        }
        const timerId = setTimeout(() => {
            setTimeLeft(timeLeft - 1);
        }, 1000);

        return () => clearTimeout(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [timeLeft]);

    if (!candidate || !question) return null;

    const progress = (timeLeft / question.maxResponseTime) * 100;

    return (
        <div className="flex justify-center items-center min-h-[80vh] py-8">
            <Card className="w-full max-w-3xl shadow-2xl animate-in fade-in-50 duration-500">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Question {candidate.currentQuestionIndex + 1} of {candidate.questions.length}</CardTitle>
                        <div className="flex items-center gap-2">
                            <Timer className="h-5 w-5 text-muted-foreground" />
                            <span className="font-semibold text-lg">{timeLeft}s</span>
                        </div>
                    </div>
                    <Progress value={progress} className="h-2 mt-2" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg">
                        <Bot className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                        <p className="text-lg font-medium leading-relaxed">{question.question}</p>
                    </div>
                    <div className="flex items-start gap-4">
                        <User className="h-8 w-8 text-accent flex-shrink-0 mt-1" />
                        <Textarea
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Type your answer here..."
                            className="h-40 text-base"
                            autoFocus
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" size="lg" onClick={submitAnswer}>
                        Submit Answer <Send className="ml-2 h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}

function ResultsDisplay() {
  const { candidates, currentCandidateId } = useInterviewState();
  const dispatch = useInterviewDispatch();
  const candidate = candidates.find(c => c.id === currentCandidateId);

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

  const handleStartNew = () => {
    dispatch({ type: 'RESET_CURRENT_INTERVIEW' });
    dispatch({ type: 'START_NEW_INTERVIEW' });
  };
  
  const handleViewAll = () => {
    dispatch({ type: 'RESET_CURRENT_INTERVIEW' });
    dispatch({ type: 'SET_ACTIVE_TAB', payload: 'interviewer' });
  };


  return (
    <div className="py-8 max-w-4xl mx-auto">
      <Card className="shadow-2xl animate-in fade-in-50 duration-500">
        <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 p-4 rounded-full w-24 h-24 flex items-center justify-center border-4 border-primary/20">
                <PartyPopper className="h-12 w-12 text-primary" />
            </div>
          <CardTitle className="text-3xl mt-4">Interview Complete!</CardTitle>
          <CardDescription>
            Congratulations, {candidate.name}. Here is your performance summary.
          </CardDescription>
          <div className="flex items-center space-x-4 pt-4 justify-center">
            <div className="text-2xl font-bold">Overall Score: <span className="text-primary">{candidate.score}/100</span></div>
          </div>
        </CardHeader>
        <CardContent>
        <ScrollArea className="h-[50vh] pr-6">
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
                {candidate.answers.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                        <FileQuestion className="mx-auto h-12 w-12" />
                        <p className="mt-2">No questions were answered.</p>
                    </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
        </CardContent>
        <CardFooter className="flex-col sm:flex-row gap-2">
            <Button className="w-full sm:w-auto" onClick={handleStartNew}>Start New Interview</Button>
            <Button className="w-full sm:w-auto" variant="secondary" onClick={handleViewAll}>View All Candidates</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
