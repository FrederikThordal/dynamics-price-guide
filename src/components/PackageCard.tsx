import { Package } from "@/types/pricing";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Check, X } from "lucide-react";

interface PackageCardProps {
  packages: Package[];
  package: Package;
  isSelected: boolean;
  onSelect: (packageId: string) => void;
  showPricing?: boolean;
}

export function PackageCard({ packages, package: pkg, isSelected, onSelect, showPricing = false }: PackageCardProps) {
  const premiumPackage = packages.find(p => p.recommended);
  
  const getButtonVariant = () => {
    if (pkg.recommended && isSelected) return "recommended";
    if (pkg.recommended) return "recommended";
    if (pkg.name.toLowerCase() === "enterprise") return "enterprise";
    if (isSelected) return "hero";
    return "outline";
  };

  const getExcludedFeatures = () => {
    if (!premiumPackage || pkg.recommended) return [];
    
    const pkgFeatureTypes = pkg.features.map(f => f.name);
    return premiumPackage.features.filter(premiumFeature => 
      !pkgFeatureTypes.includes(premiumFeature.name)
    );
  };

  const excludedFeatures = getExcludedFeatures();

  // Package details content for hover card
  const packageDetails = (
    <div className="space-y-4">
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

      {!pkg.recommended && excludedFeatures.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-muted">
          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Not included (available in Premium):
          </h4>
          <ul className="space-y-2">
            {excludedFeatures.slice(0, 3).map((feature) => (
              <li key={feature.id} className="flex items-start gap-3">
                <X className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">
                  <span className="font-medium">{feature.quantity} {feature.unit}</span>
                  {feature.period !== 'none' && (
                    <span>/{feature.period}</span>
                  )}
                  <span className="block">{feature.name}</span>
                </span>
              </li>
            ))}
            {excludedFeatures.length > 3 && (
              <li className="text-xs text-muted-foreground italic">
                +{excludedFeatures.length - 3} more features in Premium
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Card className={`relative transition-all duration-300 shadow-card hover:shadow-elevated cursor-pointer ${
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
            <CardDescription className="text-sm text-muted-foreground">
              {pkg.recommended ? "Most Popular Choice" : "Professional Solution"}
            </CardDescription>
          </CardHeader>
          
          <CardFooter className="pt-0">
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
      </HoverCardTrigger>
      <HoverCardContent className="w-80" side="top">
        <div className="space-y-2">
          <h4 className="font-semibold text-lg">{pkg.name} Package</h4>
          <p className="text-sm text-muted-foreground">
            {pkg.recommended ? "Our most popular choice" : "Professional solution for your needs"}
          </p>
        </div>
        {packageDetails}
      </HoverCardContent>
    </HoverCard>
  );
}