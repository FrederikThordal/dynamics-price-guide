import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Calculator, ArrowRight, ArrowLeft } from "lucide-react";
import { seedComplexityFactors } from "@/data/seedData";
import { UserAssessment } from "@/types/pricing";

interface ComplexityAssessmentProps {
  assessment: UserAssessment;
  complexityScores: Record<string, number>;
  onScoreChange: (factorId: string, score: number) => void;
  onComplete: () => void;
  onBack: () => void;
}

export function ComplexityAssessment({ 
  assessment, 
  complexityScores, 
  onScoreChange, 
  onComplete, 
  onBack 
}: ComplexityAssessmentProps) {
  const completedFactors = Object.keys(complexityScores).length;
  const totalFactors = seedComplexityFactors.length;
  const canContinue = completedFactors >= Math.ceil(totalFactors / 2); // At least half completed

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Assessment
            </Button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Complexity Assessment
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Help us understand your solution complexity for accurate pricing
          </p>
          <div className="mt-4">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {assessment.userCount.toLocaleString()} users • {assessment.currency.name}
            </Badge>
          </div>
        </div>

        <Card className="max-w-4xl mx-auto shadow-elevated">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-primary" />
                Complexity Factors
              </div>
              <Badge variant={completedFactors >= totalFactors ? "default" : "secondary"}>
                {completedFactors}/{totalFactors} completed
              </Badge>
            </CardTitle>
            <CardDescription>
              Rate each factor based on your organization's needs. Complete at least {Math.ceil(totalFactors / 2)} factors to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {seedComplexityFactors.map((factor) => (
              <div key={factor.id} className="space-y-4">
                <div>
                  <h4 className="font-medium text-lg">{factor.name}</h4>
                  <p className="text-sm text-muted-foreground">{factor.description}</p>
                </div>
                
                <div className="space-y-3">
                  <Slider
                    value={[complexityScores[factor.id] || 0]}
                    onValueChange={(value) => onScoreChange(factor.id, value[0])}
                    max={factor.scale}
                    min={0}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    {factor.labels.map((label, index) => (
                      <span key={index} className="text-center flex-1">
                        {label}
                      </span>
                    ))}
                  </div>
                  {complexityScores[factor.id] !== undefined && (
                    <div className="bg-accent p-3 rounded-lg">
                      <p className="text-sm font-medium text-accent-foreground">
                        Selected: {factor.labels[complexityScores[factor.id]]}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}

            <div className="pt-6 space-y-4">
              {!canContinue && (
                <div className="bg-muted p-4 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">
                    Please complete at least {Math.ceil(totalFactors / 2)} factors to see package pricing
                  </p>
                </div>
              )}
              
              <Button
                variant="hero"
                size="xl"
                onClick={onComplete}
                disabled={!canContinue}
                className="w-full gap-2"
              >
                Continue to Package Selection
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}