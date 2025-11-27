'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { startInterviewAction } from '@/lib/actions';
import { useInterviewStore } from '@/hooks/use-interview-store';
import { Logo } from '@/components/app/Logo';

export default function NewInterviewPage() {
  const [resumeText, setResumeText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { createInterview } = useInterviewStore();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (resumeText.trim().length < 100) {
      toast({
        title: 'Resume too short',
        description: 'Please paste your full resume to generate personalized questions.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const result = await startInterviewAction(resumeText);
      if (result) {
        const interviewId = createInterview(resumeText, [
          ...result.technicalQuestions.map(q => ({ text: q, type: 'technical' as const })),
          ...result.hrQuestions.map(q => ({ text: q, type: 'hr' as const })),
        ]);
        toast({
          title: 'Interview Ready!',
          description: "We've generated your personalized questions. Good luck!",
        });
        router.push(`/interview/${interviewId}`);
      } else {
        throw new Error('Failed to generate questions.');
      }
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Could not start the interview. Please try again later.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-8">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Logo className="h-12 w-12" />
          </div>
          <CardTitle className="text-3xl font-bold">Ace Interview</CardTitle>
          <CardDescription className="text-lg">
            Your personal AI-powered interview coach.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="resume-text" className="text-base font-medium">
                Paste your resume
              </Label>
              <Textarea
                id="resume-text"
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your full resume here to get personalized interview questions..."
                className="min-h-[250px] text-sm"
                required
                disabled={isLoading}
              />
              <p className="text-sm text-muted-foreground">
                We'll analyze your resume to generate relevant technical and HR questions.
              </p>
            </div>
            <Button type="submit" className="w-full text-base" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Questions...
                </>
              ) : (
                'Start Your Mock Interview'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
