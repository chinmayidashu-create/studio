'use client';

import type { Evaluation } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CheckCircle,
  Zap,
  Smile,
  MessageCircle,
  Code,
  BookOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeedbackCardProps {
  evaluation: Evaluation;
}

const criteriaIcons = {
  clarity: CheckCircle,
  fluency: Zap,
  confidence: Smile,
  communicationSkills: MessageCircle,
  technicalAccuracy: Code,
  overallFeedback: BookOpen,
};

const criteriaLabels = {
  clarity: 'Clarity',
  fluency: 'Fluency',
  confidence: 'Confidence',
  communicationSkills: 'Communication Skills',
  technicalAccuracy: 'Technical Accuracy',
  overallFeedback: 'Overall Feedback',
};

type CriteriaKey = keyof typeof criteriaIcons;

export function FeedbackCard({ evaluation }: FeedbackCardProps) {
  if (!evaluation) return null;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Your Feedback</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(evaluation).map(([key, value]) => {
          const typedKey = key as CriteriaKey;
          const Icon = criteriaIcons[typedKey];
          const label = criteriaLabels[typedKey];
          if (!Icon || !value) return null;
          
          return (
            <div key={key} className="flex gap-4">
              <div className="flex-shrink-0">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-lg',
                    key === 'overallFeedback'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-accent/10 text-accent-foreground'
                  )}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg">{label}</h3>
                <p className="text-muted-foreground">{value}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
