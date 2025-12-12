import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, PoundSterling, Shield, Rocket } from "lucide-react";
export type BusinessFocus = "cost_optimisation" | "stability_compliance" | "optimisation_innovation";
interface BusinessFocusAssessmentProps {
  onSelect: (focus: BusinessFocus) => void;
  onBack: () => void;
}
const focusOptions = [{
  id: "cost_optimisation" as BusinessFocus,
  title: "Run and keep the lights on",
  description: "Your current focus is to keep the platform stable and running as intended.",
  detail: "You want a reliable operating model that covers day-to-day essentials — timely issue handling, predictable support, and the confidence that your core applications stay available without unnecessary cost or complexity.",
  icon: PoundSterling
}, {
  id: "stability_compliance" as BusinessFocus,
  title: "Manage change in a controlled and secure way",
  description: "While day-to-day stability is under control, your priority is to manage change reliably.",
  detail: "This means ensuring updates, improvements, and regulatory changes are introduced in a predictable, well-governed way — so the platform evolves without creating disruption or risk for the business.",
  icon: Shield
}, {
  id: "optimisation_innovation" as BusinessFocus,
  title: "Optimisation and innovation",
  description: "With stability and controlled change in place, the focus moves to using technology more actively to improve performance and support business growth.",
  detail: "You want a setup that frees up capacity, supports continuous improvement, and enables new initiatives that drive business growth — using the platform as a foundation for optimisation and innovation, not just day-to-day operations.",
  icon: Rocket
}];
export function BusinessFocusAssessment({
  onSelect,
  onBack
}: BusinessFocusAssessmentProps) {
  return <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Button variant="ghost" onClick={onBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
          <p className="text-sm font-medium text-primary uppercase tracking-wide mb-2">
        </p>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Define your top priority now</h1>
          <p className="text-muted-foreground max-w-3xl mx-auto mb-2 text-base">
            Your core business focus determines what your managed services setup must enable.
          </p>
          
          <p className="text-sm text-muted-foreground mt-4 italic">For the purpose of this assessment, we’ve simplified the choices to a single primary focus. The options represent a progression from basic operations to more advanced use. Please select one option that best reflects your current situation. You can refine the result with an expert later.</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {focusOptions.map((option, index) => {
          const Icon = option.icon;
          return <Card key={option.id} className="shadow-elevated hover:shadow-lg transition-shadow cursor-pointer group" onClick={() => onSelect(option.id)}>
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
                        <h3 className="text-xl font-semibold text-foreground">{option.title}</h3>
                      </div>
                      <p className="text-muted-foreground">{option.description}</p>
                      <p className="text-sm text-muted-foreground">{option.detail}</p>
                    </div>
                    <div className="flex-shrink-0">
                      <Button variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        Select this focus
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>;
        })}
        </div>
      </div>
    </div>;
}