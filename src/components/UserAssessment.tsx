import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Users, Globe, ArrowRight } from "lucide-react";
import { Currency, UserAssessment as UserAssessmentType } from "@/types/pricing";

interface UserAssessmentProps {
  supportedCurrencies: Currency[];
  onComplete: (assessment: UserAssessmentType) => void;
}

export function UserAssessment({ onComplete, supportedCurrencies }: UserAssessmentProps) {
  const [userCount, setUserCount] = useState(1000);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(supportedCurrencies[0]);

  const handleUserCountChange = (value: string) => {
    const num = parseInt(value) || 0;
    setUserCount(Math.max(1, num));
  };

  const handleCurrencyChange = (currencyCode: string) => {
    const currency = supportedCurrencies.find(c => c.code === currencyCode);
    if (currency) {
      setSelectedCurrency(currency);
    }
  };

  const handleContinue = () => {
    onComplete({
      userCount,
      currency: selectedCurrency
    });
  };

  const getTierDescription = (count: number) => {
    if (count <= 1000) {
      return "Small Organisation (≤1,000 users)";
    } else if (count <= 10000) {
      return "Medium Organisation (1,001–10,000 users)";
    } else {
      return "Enterprise (10,001+ users)";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Let's Begin Your Assessment
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Help us understand your requirements to provide accurate Dynamics 365 solution pricing
          </p>
        </div>

        <Card className="max-w-2xl mx-auto shadow-elevated">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              Basic Information
            </CardTitle>
            <CardDescription>
              Tell us about your organisation size and preferred currency
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Currency Selection */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base font-medium">
                <Globe className="h-4 w-4 text-primary" />
                Preferred Currency
              </Label>
              <Select value={selectedCurrency.code} onValueChange={handleCurrencyChange}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supportedCurrencies.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{currency.symbol}</span>
                        <span>{currency.name} ({currency.code})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* User Count */}
            <div className="space-y-4">
              <Label htmlFor="userCount" className="text-base font-medium">
                Number of Users in Your Organisation
              </Label>
              <Input
                id="userCount"
                type="number"
                value={userCount}
                onChange={(e) => handleUserCountChange(e.target.value)}
                placeholder="Enter number of users"
                className="text-center text-lg h-12"
                min="1"
              />
              
              <div className="space-y-4">
                <Label className="text-sm text-muted-foreground">Adjust with slider:</Label>
                <Slider
                  value={[userCount]}
                  onValueChange={(value) => setUserCount(value[0])}
                  max={50000}
                  min={1}
                  step={userCount <= 1000 ? 100 : userCount <= 10000 ? 500 : 1000}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1</span>
                  <span>50,000+</span>
                </div>
              </div>

              {/* Tier Indicator */}
              <div className="bg-accent p-4 rounded-lg text-center">
                <p className="text-sm text-accent-foreground">
                  <strong>Organisation Size:</strong> {getTierDescription(userCount)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {userCount.toLocaleString()} users • Pricing in {selectedCurrency.name}
                </p>
              </div>
            </div>

            {/* Continue Button */}
            <div className="pt-6">
              <Button
                variant="hero"
                size="xl"
                onClick={handleContinue}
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