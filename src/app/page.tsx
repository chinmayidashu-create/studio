'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { startInterviewAction } from '@/lib/actions';
import { useInterviewStore } from '@/hooks/use-interview-store';
import { Logo } from '@/components/app/Logo';

export default function NewInterviewPage() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { createInterview } = useInterviewStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Please upload a resume smaller than 2MB.',
          variant: 'destructive',
        });
        setResumeFile(null);
        return;
      }
      setResumeFile(file);
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          resolve(event.target.result as string);
        } else {
          reject(new Error("Failed to read file"));
        }
      };
      reader.onerror = () => {
        reject(new Error("Error reading file"));
      };
      reader.readAsDataURL(file);
    });
  };

  const fileToText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          // Here we get ArrayBuffer, convert it to string
          const textDecoder = new TextDecoder();
          resolve(textDecoder.decode(event.target.result as ArrayBuffer));
        } else {
          reject(new Error("Failed to read file as text"));
        }
      };
      reader.onerror = () => {
        reject(new Error("Error reading file"));
      };
      reader.readAsArrayBuffer(file);
    });
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!resumeFile) {
      toast({
        title: 'No resume uploaded',
        description: 'Please upload your resume to generate personalized questions.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const resumeDataUri = await fileToDataUri(resumeFile);
      // We still need the text for storing in the session
      const resumeText = await fileToText(resumeFile); 
      
      const result = await startInterviewAction(resumeDataUri);
      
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
              <Label htmlFor="resume-file" className="text-base font-medium">
                Upload your resume
              </Label>
              <div className="flex items-center justify-center w-full">
                  <Label htmlFor="resume-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/50">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                          {resumeFile ? (
                            <p className="font-semibold text-primary">{resumeFile.name}</p>
                          ) : (
                            <>
                              <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                              <p className="text-xs text-muted-foreground">PDF, DOCX, or TXT (MAX. 2MB)</p>
                            </>
                          )}
                      </div>
                      <Input id="resume-file" type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.doc,.docx,.txt" disabled={isLoading} />
                  </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                We'll analyze your resume to generate relevant technical and HR questions.
              </p>
            </div>
            <Button type="submit" className="w-full text-base" disabled={isLoading || !resumeFile}>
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
