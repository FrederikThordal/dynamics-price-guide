import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Calculator, ArrowRight, ArrowLeft } from "lucide-react";
import { UserAssessment, ComplexityFactor } from "@/types/pricing";

interface ComplexityAssessmentProps {
  complexityFactors: ComplexityFactor[];
  assessment: UserAssessment;
  complexityScores: Record<string, number>;
  onScoreChange: (factorId: string, score: number) => void;
  onComplete: () => void;
  onBack: () => void;
}

export function ComplexityAssessment({ 
  complexityFactors,
  assessment, 
  complexityScores, 
  onScoreChange, 
  onComplete, 
  onBack 
}: ComplexityAssessmentProps) {
  const completedFactors = Object.keys(complexityScores).length;
  const totalFactors = complexityFactors.length;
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
              These inputs allow us to estimate the level of support your operating model typically requires.
              Complete at least three factors to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {complexityFactors.map((factor) => (
              <div key={factor.id} className="space-y-4">
                <div>
                  <h4 className="font-medium text-lg">{factor.name}</h4>
                  <p className="text-sm text-muted-foreground">{factor.description}</p>
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor={factor.id}>Select your level:</Label>
                  <Select
                    value={complexityScores[factor.id]?.toString() || ""}
                    onValueChange={(value) => onScoreChange(factor.id, parseInt(value))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose an option..." />
                    </SelectTrigger>
                    <SelectContent>
                      {factor.labels.map((label, index) => (
                        <SelectItem key={index} value={index.toString()}>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {index + 1}
                            </Badge>
                            <span>{label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {complexityScores[factor.id] !== undefined && (
                    <div className="bg-accent p-3 rounded-lg">
                      <p className="text-sm font-medium text-accent-foreground">
                        <span className="text-primary">Selected:</span> {factor.labels[complexityScores[factor.id]]}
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