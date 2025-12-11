import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, PoundSterling, Shield, Rocket } from "lucide-react";

export type BusinessFocus = 'cost_optimisation' | 'stability_compliance' | 'optimisation_innovation';

interface BusinessFocusAssessmentProps {
  onSelect: (focus: BusinessFocus) => void;
  onBack: () => void;
}

const focusOptions = [
  {
    id: 'cost_optimisation' as BusinessFocus,
    title: 'Cost Optimisation',
    description: 'Your priority is to run essential operations cost-effectively, paying only what is necessary to keep your platform stable and reliable.',
    detail: 'You want confidence that your investment is right-sized and aligned with industry standards, without overspending on capabilities you do not currently need.',
    icon: PoundSterling,
  },
  {
    id: 'stability_compliance' as BusinessFocus,
    title: 'Stability, compliance, and operational confidence',
    description: 'Your priority is a resilient, well-governed operating model that supports the business without disruption.',
    detail: 'You want to reduce incidents, strengthen compliance, manage updates effectively, and ensure changes do not interrupt operations.',
    icon: Shield,
  },
  {
    id: 'optimisation_innovation' as BusinessFocus,
    title: 'Optimisation and Innovation',
    description: 'Your focus is on using technology to create competitive advantage.',
    detail: 'You want an operating model that frees up capacity, supports continuous improvement, and enables new initiatives that drive business growth.',
    icon: Rocket,
  },
];

export function BusinessFocusAssessment({ onSelect, onBack }: BusinessFocusAssessmentProps) {
  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
          <p className="text-sm font-medium text-primary uppercase tracking-wide mb-2">
            Define Your Current Focus
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Define Your Current Business Focus
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-2">
            Your priorities determine what your operating model must enable.
          </p>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Select the focus that best reflects where your organisation is today.
          </p>
          <p className="text-sm text-muted-foreground mt-4 italic">
            (This helps us tailor your benchmark and recommended capabilities.)
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {focusOptions.map((option, index) => {
            const Icon = option.icon;
            return (
              <Card 
                key={option.id} 
                className="shadow-elevated hover:shadow-lg transition-shadow cursor-pointer group"
                onClick={() => onSelect(option.id)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-primary" />
                        <h3 className="text-xl font-semibold text-foreground">
                          {option.title}
                        </h3>
                      </div>
                      <p className="text-muted-foreground">
                        {option.description}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {option.detail}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <Button 
                        variant="outline" 
                        className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                      >
                        Select this focus
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
