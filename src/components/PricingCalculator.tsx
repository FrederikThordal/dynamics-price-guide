import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { calculateFinalPricing, formatCurrency, calculateDynamicFeatureQuantity } from "@/utils/pricingCalculator";
import { usePricingData } from "@/hooks/usePricingData";
import { UserAssessment } from "./UserAssessment";
import { ComplexityAssessment } from "./ComplexityAssessment";
import { BusinessFocusAssessment, BusinessFocus } from "./BusinessFocusAssessment";
import { MaturityRecommendations } from "./MaturityRecommendations";
import { Download, Share2, ArrowLeft } from "lucide-react";
import { UserAssessment as UserAssessmentType } from "@/types/pricing";

// Map business focus to package names
const focusToPackageMap: Record<BusinessFocus, string> = {
  'cost_optimisation': 'basic',
  'stability_compliance': 'premium',
  'optimisation_innovation': 'enterprise',
};

export function PricingCalculator() {
  const { packages, complexityFactors, settings, supportedCurrencies, convertCurrency, isLoading } = usePricingData();
  const [assessment, setAssessment] = useState<UserAssessmentType | null>(null);
  const [businessFocus, setBusinessFocus] = useState<BusinessFocus | null>(null);
  const [complexityScores, setComplexityScores] = useState<Record<string, number>>({});
  const [complexityCompleted, setComplexityCompleted] = useState(false);
  const [showYearly, setShowYearly] = useState(false);

  // Auto-select package based on business focus
  const selectedPkg = useMemo(() => {
    if (!businessFocus) return null;
    const packageName = focusToPackageMap[businessFocus];
    return packages.find(pkg => pkg.id.toLowerCase() === packageName || pkg.name.toLowerCase() === packageName);
  }, [businessFocus, packages]);
  
  const calculation = useMemo(() => 
    assessment && selectedPkg && settings ? calculateFinalPricing(
      assessment.userCount, 
      selectedPkg, 
      complexityScores, 
      complexityFactors, 
      settings,
      convertCurrency,
      assessment.currency.code
    ) : null,
    [assessment, selectedPkg, complexityScores, complexityFactors, settings, convertCurrency]
  );

  const handleComplexityScore = (factorId: string, score: number) => {
    setComplexityScores(prev => ({
      ...prev,
      [factorId]: score
    }));
  };

  const handleComplexityComplete = () => {
    setComplexityCompleted(true);
  };

  const handleBackToBusinessFocus = () => {
    setBusinessFocus(null);
  };

  const formatPrice = (amount: number) => {
    return assessment ? formatCurrency(amount, assessment.currency.code) : formatCurrency(amount);
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading pricing data...</p>
        </div>
      </div>
    );
  }

  // Show user assessment if not completed
  if (!assessment) {
    return <UserAssessment onComplete={setAssessment} supportedCurrencies={supportedCurrencies} />;
  }

  // Filter out Digital Maturity question
  const filteredComplexityFactors = complexityFactors.filter(
    factor => factor.id !== 'maturity' && !factor.name.toLowerCase().includes('digital maturity')
  );

  // Show complexity assessment if not completed
  if (!complexityCompleted) {
    return (
      <ComplexityAssessment
        assessment={assessment}
        complexityFactors={filteredComplexityFactors}
        complexityScores={complexityScores}
        onScoreChange={handleComplexityScore}
        onComplete={handleComplexityComplete}
        onBack={() => setAssessment(null)}
      />
    );
  }

  // Show business focus selection if not completed
  if (!businessFocus) {
    return (
      <BusinessFocusAssessment
        onSelect={setBusinessFocus}
        onBack={() => setComplexityCompleted(false)}
      />
    );
  }


  if (!calculation || !selectedPkg) return null;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        {/* Results Section */}
        <div className="space-y-8">
          <div className="text-center">
            <Button
              variant="outline"
              onClick={handleBackToBusinessFocus}
              className="mb-6"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Business Focus
            </Button>
          </div>

          {/* Maturity Recommendations - Displayed first */}
          <MaturityRecommendations businessFocus={businessFocus} />

          {/* Price Summary */}
          <Card className="max-w-4xl mx-auto shadow-elevated">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold">
                Indicative cost for your recommended operating model
              </CardTitle>
              <CardDescription className="text-lg max-w-2xl mx-auto">
                Using the information you shared, we've calculated an estimated cost range aligned with organisations of similar size and complexity.
                Because this assessment uses high-level factors, our specialists can fine-tune the estimate with you to ensure it accurately reflects your setup.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted p-6 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg">Your recommended package: {selectedPkg.name}</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBackToBusinessFocus}
                  >
                    Change Business Focus
                  </Button>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-primary mb-3">✓ The following components are included in the {selectedPkg.name} package to support the outcomes recommended for your operating model</h4>
                    <ul className="space-y-2">
                      {selectedPkg.features.map((feature) => (
                        <li key={feature.id} className="flex items-center gap-2 text-sm">
                          <Badge variant="secondary" className="text-xs">
                            {calculateDynamicFeatureQuantity(feature, assessment.userCount, calculation.finalMonthlyPrice)} {feature.unit}
                            {feature.period !== 'none' && `/${feature.period}`}
                          </Badge>
                          <span>{feature.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {!selectedPkg.recommended && (
                    <div>
                      <h4 className="font-medium text-muted-foreground mb-3">⚠ Not Included (Available in Premium+)</h4>
                      <ul className="space-y-2">
                       {(() => {
                          const premiumPackage = packages.find(p => p.recommended);
                          const enterprisePackage = packages.find(p => p.name.toLowerCase() === 'enterprise');
                          const allHigherFeatures = [...(premiumPackage?.features || []), ...(enterprisePackage?.features || [])];
                          const currentFeatureNames = selectedPkg.features.map(f => f.name);
                          const excludedFeatures = allHigherFeatures.filter(f => !currentFeatureNames.includes(f.name));
                          const uniqueExcluded = excludedFeatures.filter((f, index, self) => 
                            index === self.findIndex(feat => feat.name === f.name)
                          );
                          
                          return uniqueExcluded.slice(0, 5).map((feature) => (
                            <li key={feature.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="outline" className="text-xs">
                                {feature.quantity} {feature.unit}
                                {feature.period !== 'none' && `/${feature.period}`}
                              </Badge>
                              <span>{feature.name}</span>
                            </li>
                          ));
                        })()}
                      </ul>
                       {(() => {
                        const premiumPackage = packages.find(p => p.recommended);
                        const enterprisePackage = packages.find(p => p.name.toLowerCase() === 'enterprise');
                        const allHigherFeatures = [...(premiumPackage?.features || []), ...(enterprisePackage?.features || [])];
                        const currentFeatureNames = selectedPkg.features.map(f => f.name);
                        const excludedFeatures = allHigherFeatures.filter(f => !currentFeatureNames.includes(f.name));
                        const uniqueExcluded = excludedFeatures.filter((f, index, self) => 
                          index === self.findIndex(feat => feat.name === f.name)
                        );
                        
                        return uniqueExcluded.length > 5 && (
                          <p className="text-xs text-muted-foreground italic mt-2">
                            +{uniqueExcluded.length - 5} more features available in higher tiers
                          </p>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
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

              {/* Complexity Summary */}
              <div className="bg-muted p-6 rounded-lg">
                <h3 className="font-semibold text-lg mb-4">Complexity Assessment Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-4">
                  <div className="bg-background p-3 rounded">
                    <p className="text-2xl font-bold text-primary">{calculation.complexityScore.toFixed(1)}%</p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                  <div className="bg-background p-3 rounded">
                    <p className="text-2xl font-bold text-primary">+{calculation.complexityImpact.toFixed(1)}%</p>
                    <p className="text-xs text-muted-foreground">Impact</p>
                  </div>
                  <div className="bg-background p-3 rounded">
                    <p className="text-2xl font-bold text-primary">{Object.keys(complexityScores).length}</p>
                    <p className="text-xs text-muted-foreground">Factors</p>
                  </div>
                  <div className="bg-background p-3 rounded">
                    <p className="text-2xl font-bold text-primary">{assessment.userCount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Users</p>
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
                        {calculateDynamicFeatureQuantity(feature, assessment.userCount, calculation.finalMonthlyPrice)} {feature.unit}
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
      </div>
    </div>
  );
}