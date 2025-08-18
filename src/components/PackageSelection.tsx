import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PackageCard } from "./PackageCard";
import { Package } from "@/types/pricing";
import { Zap, ArrowRight, ArrowLeft } from "lucide-react";
import { UserAssessment } from "@/types/pricing";

interface PackageSelectionProps {
  packages: Package[];
  assessment: UserAssessment;
  complexityScores: Record<string, number>;
  selectedPackage: string;
  onPackageSelect: (packageId: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function PackageSelection({ 
  packages,
  assessment,
  complexityScores, 
  selectedPackage, 
  onPackageSelect, 
  onContinue, 
  onBack 
}: PackageSelectionProps) {
  const hasSelectedPackage = selectedPackage !== '';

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
              Back to Complexity
            </Button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Choose Your Package
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Based on {assessment.userCount.toLocaleString()} users • {assessment.currency.name} • Complexity assessed
          </p>
          <div className="mt-4">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {Object.keys(complexityScores).length} complexity factors assessed
            </Badge>
          </div>
        </div>

        {/* Package Selection */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8 flex items-center justify-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            Select Your Solution Package
          </h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[...packages]
              .sort((a, b) => {
                // Order: Basic, Premium, Enterprise
                const order = ['Basic', 'Premium', 'Enterprise'];
                return order.indexOf(a.name) - order.indexOf(b.name);
              })
              .map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  package={pkg}
                  packages={packages}
                  isSelected={selectedPackage === pkg.id}
                  onSelect={onPackageSelect}
                  showPricing={false}
                  userCount={assessment.userCount}
                  monthlyCost={0} // We don't have pricing calculated yet at this stage
                />
              ))}
          </div>
        </section>

        {/* Continue Button */}
        {hasSelectedPackage && (
          <div className="text-center">
            <Card className="max-w-md mx-auto shadow-card mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Ready to See Your Pricing?</CardTitle>
                <CardDescription>
                  You've selected the {packages.find(p => p.id === selectedPackage)?.name} package
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="hero"
                  size="xl"
                  onClick={onContinue}
                  className="w-full gap-2"
                >
                  Calculate My Custom Pricing
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}