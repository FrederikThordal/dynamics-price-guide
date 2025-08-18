import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { PackageCard } from "./PackageCard";
import { seedPackages, seedComplexityFactors } from "@/data/seedData";
import { calculateFinalPricing, formatCurrency } from "@/utils/pricingCalculator";
import { UserAssessment } from "./UserAssessment";
import { Users, Calculator, Zap, Download, Share2, ArrowLeft } from "lucide-react";
import { UserAssessment as UserAssessmentType } from "@/types/pricing";

export function PricingCalculator() {
  const [assessment, setAssessment] = useState<UserAssessmentType | null>(null);
  const [selectedPackage, setSelectedPackage] = useState(seedPackages[1].id); // Premium by default
  const [complexityScores, setComplexityScores] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [showYearly, setShowYearly] = useState(false);

  const selectedPkg = seedPackages.find(pkg => pkg.id === selectedPackage)!;
  
  const calculation = useMemo(() => 
    assessment ? calculateFinalPricing(assessment.userCount, selectedPkg, complexityScores, seedComplexityFactors) : null,
    [assessment, selectedPkg, complexityScores]
  );

  const handleUserCountChange = (value: string) => {
    const num = parseInt(value) || 0;
    if (assessment) {
      setAssessment({ ...assessment, userCount: Math.max(1, num) });
    }
  };

  const handleComplexityScore = (factorId: string, score: number) => {
    setComplexityScores(prev => ({
      ...prev,
      [factorId]: score
    }));
  };

  const getTierDescription = () => {
    if (!calculation) return '';
    if (calculation.tier === 'tier1') {
      return `≤1,000 users (billed in steps of ${calculation.stepSize})`;
    } else if (calculation.tier === 'tier2') {
      return `1,001-10,000 users (billed in steps of ${calculation.stepSize})`;
    } else {
      return `10,001+ users (billed in steps of ${calculation.stepSize})`;
    }
  };

  const formatPrice = (amount: number) => {
    return assessment ? formatCurrency(amount, assessment.currency.code) : formatCurrency(amount);
  };

  // Show user assessment if not completed
  if (!assessment) {
    return <UserAssessment onComplete={setAssessment} />;
  }

  if (!calculation) return null;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Button
              variant="ghost"
              onClick={() => setAssessment(null)}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Change Assessment
            </Button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Choose Your Package
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Based on {assessment.userCount.toLocaleString()} users • Pricing in {assessment.currency.name}
          </p>
        </div>

        {!showResults ? (
          <div className="space-y-12">
            {/* Package Selection */}
            <section>
              <h2 className="text-2xl font-bold text-center mb-8 flex items-center justify-center gap-2">
                <Zap className="h-6 w-6 text-primary" />
                Choose Your Package
              </h2>
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {seedPackages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    package={pkg}
                    isSelected={selectedPackage === pkg.id}
                    onSelect={setSelectedPackage}
                  />
                ))}
              </div>
            </section>

            {/* User Count Input */}
            <section>
              <Card className="max-w-2xl mx-auto shadow-card">
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Number of Users
                  </CardTitle>
                  <CardDescription>
                    Enter your total user count. Pricing tiers: {getTierDescription()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="userCount">User Count</Label>
                    <Input
                      id="userCount"
                      type="number"
                      value={assessment.userCount}
                      onChange={(e) => handleUserCountChange(e.target.value)}
                      placeholder="Enter number of users"
                      className="text-center text-lg"
                      min="1"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <Label>Adjust with slider:</Label>
                    <Slider
                      value={[assessment.userCount]}
                      onValueChange={(value) => setAssessment({ ...assessment, userCount: value[0] })}
                      max={50000}
                      min={1}
                      step={calculation.tier === 'tier1' ? 100 : calculation.tier === 'tier2' ? 500 : 10000}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>1</span>
                      <span>50,000+</span>
                    </div>
                  </div>

                  {assessment.userCount !== calculation.billableUsers && (
                    <div className="bg-accent p-4 rounded-lg">
                      <p className="text-sm text-accent-foreground">
                        <strong>Billing Note:</strong> You entered {assessment.userCount.toLocaleString()} users → 
                        billed at {calculation.billableUsers.toLocaleString()} users ({getTierDescription()})
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Complexity Factors */}
            <section>
              <Card className="max-w-3xl mx-auto shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-primary" />
                    Complexity Assessment (Optional)
                  </CardTitle>
                  <CardDescription>
                    Help us understand your solution complexity for accurate pricing
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible>
                    <AccordionItem value="complexity">
                      <AccordionTrigger>
                        Complexity Factors 
                        {Object.keys(complexityScores).length > 0 && (
                          <Badge variant="secondary" className="ml-2">
                            {Object.keys(complexityScores).length} completed
                          </Badge>
                        )}
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-6">
                          {seedComplexityFactors.map((factor) => (
                            <div key={factor.id} className="space-y-3">
                              <div>
                                <h4 className="font-medium">{factor.name}</h4>
                                <p className="text-sm text-muted-foreground">{factor.description}</p>
                              </div>
                              
                              <div className="space-y-2">
                                <Slider
                                  value={[complexityScores[factor.id] || 0]}
                                  onValueChange={(value) => handleComplexityScore(factor.id, value[0])}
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
                                  <p className="text-sm font-medium text-primary">
                                    Selected: {factor.labels[complexityScores[factor.id]]}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            </section>

            {/* Calculate Button */}
            <div className="text-center">
              <Button
                variant="hero"
                size="xl"
                onClick={() => setShowResults(true)}
                className="min-w-64"
              >
                Calculate Your Price
              </Button>
            </div>
          </div>
        ) : (
          /* Results Section */
          <div className="space-y-8">
            <div className="text-center">
              <Button
                variant="outline"
                onClick={() => setShowResults(false)}
                className="mb-6"
              >
                ← Back to Configuration
              </Button>
            </div>

            {/* Price Summary */}
            <Card className="max-w-4xl mx-auto shadow-elevated">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold">
                  Your {selectedPkg.name} Package Pricing
                </CardTitle>
                <CardDescription className="text-lg">
                  Based on {calculation.billableUsers.toLocaleString()} billable users
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Price Breakdown */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Price Breakdown</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Base Price:</span>
                        <span className="font-medium">{formatPrice(calculation.basePrice)}/month</span>
                      </div>
                      {calculation.complexityImpact > 0 && (
                        <div className="flex justify-between">
                          <span>Complexity Uplift ({calculation.complexityImpact.toFixed(1)}%):</span>
                          <span className="font-medium">
                            +{formatPrice(calculation.finalMonthlyPrice - calculation.basePrice)}/month
                          </span>
                        </div>
                      )}
                      <hr className="my-2" />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Monthly Total:</span>
                        <span className="text-primary">{formatPrice(calculation.finalMonthlyPrice)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">Pricing Options</h3>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowYearly(!showYearly)}
                      >
                        {showYearly ? "Show Monthly" : "Show Yearly"}
                      </Button>
                    </div>
                    
                    <div className="bg-gradient-primary p-6 rounded-lg text-primary-foreground">
                      <div className="text-center">
                        <p className="text-sm opacity-90">
                          {showYearly ? "Annual Price (10% discount)" : "Monthly Price"}
                        </p>
                        <p className="text-3xl font-bold">
                          {formatPrice(showYearly ? calculation.finalYearlyPrice : calculation.finalMonthlyPrice)}
                          <span className="text-lg font-normal">
                            /{showYearly ? "year" : "month"}
                          </span>
                        </p>
                        {showYearly && (
                          <p className="text-sm opacity-90 mt-1">
                            Save {formatPrice(calculation.finalMonthlyPrice * 12 - calculation.finalYearlyPrice)} annually
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Features List */}
                <div>
                  <h3 className="font-semibold text-lg mb-4">Included Features</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {selectedPkg.features.map((feature) => (
                      <div key={feature.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                        <Badge variant="secondary" className="font-medium">
                          {feature.quantity} {feature.unit}
                          {feature.period !== 'none' && `/${feature.period}`}
                        </Badge>
                        <span className="text-sm">{feature.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-4 justify-center pt-6">
                  <Button variant="hero" size="lg" className="gap-2">
                    <Download className="h-4 w-4" />
                    Export PDF Quote
                  </Button>
                  <Button variant="outline" size="lg" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Share Quote
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}