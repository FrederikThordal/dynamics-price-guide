import { Package } from "@/types/pricing";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/utils/pricingCalculator";
import { Check } from "lucide-react";

interface PackageCardProps {
  package: Package;
  isSelected: boolean;
  onSelect: (packageId: string) => void;
}

export function PackageCard({ package: pkg, isSelected, onSelect }: PackageCardProps) {
  const getButtonVariant = () => {
    if (pkg.recommended && isSelected) return "recommended";
    if (pkg.recommended) return "recommended";
    if (pkg.name.toLowerCase() === "enterprise") return "enterprise";
    if (isSelected) return "hero";
    return "outline";
  };

  return (
    <Card className={`relative transition-all duration-300 shadow-card hover:shadow-elevated ${
      isSelected 
        ? "ring-2 ring-primary shadow-glow transform scale-105" 
        : "hover:transform hover:scale-105"
    } ${
      pkg.recommended 
        ? "border-recommended border-2" 
        : ""
    }`}>
      {pkg.recommended && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-recommended text-recommended-foreground px-3 py-1 text-xs font-semibold">
            Recommended
          </Badge>
        </div>
      )}
      
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-xl font-bold text-foreground">
          {pkg.name}
        </CardTitle>
        <CardDescription className="text-lg font-semibold text-primary">
          From {formatCurrency(pkg.minMonthlyFee)}/month
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            What's included:
          </h4>
          <ul className="space-y-2">
            {pkg.features.map((feature) => (
              <li key={feature.id} className="flex items-start gap-3">
                <Check className="h-4 w-4 text-recommended flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground">
                  <span className="font-medium">{feature.quantity} {feature.unit}</span>
                  {feature.period !== 'none' && (
                    <span className="text-muted-foreground">/{feature.period}</span>
                  )}
                  <span className="block text-muted-foreground">{feature.name}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
      
      <CardFooter>
        <Button
          variant={getButtonVariant()}
          size="lg"
          className="w-full"
          onClick={() => onSelect(pkg.id)}
        >
          {isSelected ? "Selected" : "Select Package"}
        </Button>
      </CardFooter>
    </Card>
  );
}