import { PricingCalculator } from "@/components/PricingCalculator";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <Link to="/admin">
          <Button variant="outline" size="sm">
            <Settings className="mr-2 h-4 w-4" />
            Admin
          </Button>
        </Link>
      </div>
      <PricingCalculator />
    </div>
  );
};

export default Index;
