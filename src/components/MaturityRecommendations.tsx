import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, ArrowRight, Target, Shield, Lightbulb } from "lucide-react";
import { BusinessFocus } from "./BusinessFocusAssessment";
interface MaturityRecommendationsProps {
  businessFocus: BusinessFocus;
}
interface MaturityContent {
  title: string;
  headline: string;
  description: string;
  maturityRange: string;
  icon: React.ReactNode;
  whatItMeans: string;
  whatNeedsToBeInPlace: string[];
  outcomes: string[];
  risksAndInefficiencies: string[];
  nextSteps: string[];
}
const maturityContentMap: Record<BusinessFocus, MaturityContent> = {
  cost_optimisation: {
    title: "Emerging",
    headline: "Benchmark for your operating model",
    description:
      "Based on your responses, we've identified key capabilities and outcomes your managed services setup should enable in organisations of a similar complexity. This setup provides a foundation for improving stability, reducing risk and preparing for future growth.",
    maturityRange: "20–40% maturity",
    icon: <Target className="h-6 w-6" />,
    whatItMeans:
      "You need the essentials in place to keep your systems running in a stable and predictable way. At this focus level, most attention naturally shifts toward day-to-day support. This ensures business continuity and user satisfaction, but it limits your ability to adopt new capabilities or improve the solution at pace — which can slow down business growth if not addressed.",
    whatNeedsToBeInPlace: [
      "Support that helps you maintain continuity without major disruption and gives clear cost control",
      "Structured processes for incidents and service requests",
      "Access to guidance on new technical developments",
      "Proactive monitoring, automation and knowledge-building to reduce repetitive work",
    ],
    outcomes: [
      "Reduce application run costs by up to 44% over 5 years through automation, optimisation and lean operations",
      "Decrease the number of incidents by 50% over 5 years",
      "Mature operations to prevent incidents and reduce unstructured service requests",
      "Shorten time to resolution through proactive monitoring and knowledge libraries",
    ],
    risksAndInefficiencies: [
      "Limited capacity to prepare for or manage continuous change",
      "Slow uptake of new features, updates or regulatory requirements",
      "Less control over how stable, predictable and compliant the solution remains",
      "Fewer insights to plan improvements or optimise usage and cost",
      "More reactive work compared with planned improvements",
    ],
    nextSteps: [
      "Prepare for continuous change by introducing clear processes for assessing, testing and deploying new features and regulatory updates",
      "Create the foundation for safe adoption of new capabilities and future enhancements without disrupting stability",
      "Improve security and compliance with a more structured model for managing access, updates and data protection",
      "Optimise licences and access to reduce cost, remove inefficiencies and ensure the right level of control across your environment",
    ],
  },
  stability_compliance: {
    title: "Established",
    headline: "Benchmark for your operating model",
    description:
      "Based on your responses, we've identified key capabilities and outcomes your managed services set up should enable in organisations of a similar complexity. This setup supports continued stability while enabling structured adoption of new capabilities.",
    maturityRange: "45–75% maturity",
    icon: <Shield className="h-6 w-6" />,
    whatItMeans:
      "Your systems should be supported with more structure and consistency. You must find yourself in a position where stability is improving, and you can focus more on keeping capabilities current. Innovation is possible, though not yet fully embedded.",
    whatNeedsToBeInPlace: [
      "A single point of contact who pulls in the right experts as needed",
      "Reliable delivery of updates and new features",
      "Clearer processes that reduce disruption and keep systems steady",
      "A baseline to measure performance and track improvements over time",
      "Strong governance over user access, data protection and compliance requirements",
      "A clear model for reviewing and optimising licences to reduce cost and improve utilisation",
    ],
    outcomes: [
      "Accelerate time-to-market for new features by up to 40% through structured change, DevOps practices and agile AMS workflows",
      "Achieve a 95% change success rate with zero critical incidents through proactive change and release management",
      "Reach 99.7% application availability supported by proactive monitoring and predictive maintenance",
      "Improve end-user satisfaction by up to 20% through experience-level insights and continuous service improvements",
    ],
    risksAndInefficiencies: [
      "Even with strong maturity, new business demands or technology changes can uncover new gaps",
      "Slow progress in reducing 'innovation debt', which limits the impact of change initiatives",
      "Complacency may lead to slowing innovation or missed opportunities",
      "Growing complexity can make alignment harder without continual review",
      "Innovations that happen occasionally rather than consistently",
      "IT remaining seen as a support function rather than a driver of growth",
    ],
    nextSteps: [
      "Increase visibility and governance to prioritise improvements based on business value",
      "Reduce innovation debt by embedding processes that support timely adoption of value-added optimisations that bring you competitive advantage",
      "Enable IT and business teams to collaborate on a broader, longer-term digital roadmap",
    ],
  },
  optimisation_innovation: {
    title: "Evolving",
    headline: "Benchmark for your operating model",
    description:
      "Based on your responses, we've identified key capabilities and outcomes your managed services setup should enable in organisations of a similar complexity. These recommendations are designed to help you maximise innovation, accelerate time-to-value and position IT as a strategic driver of growth.",
    maturityRange: "80–100% maturity",
    icon: <Lightbulb className="h-6 w-6" />,
    whatItMeans:
      "Your operations should be mature, proactive and well aligned with your business priorities. Support is structured, improvements are planned and monitored, and you have the foundation to innovate at scale.",
    whatNeedsToBeInPlace: [
      "Collaboration frameworks that position IT as a driver of growth rather than a support function",
      "Clear governance that helps IT prioritise enhancements based on business value",
      "A defined innovation model that turns new features and regulatory changes into opportunities",
      "Proactive maintenance and monitoring",
      "Priority support when you need it",
      "Security and access management built into your processes",
      "A forward-looking upgrade roadmap",
      "Training that helps your teams use functionality effectively",
      "Ongoing security testing and optimisation",
      "Realistic digital roadmapping and application prototyping",
      "Support for adoption and change to help you realise value from new capabilities",
    ],
    outcomes: [
      "Free up 25% of IT capacity for innovation by offloading non-core operational tasks",
      "Deliver measurable ROI on AMS investment through continuous improvement and business-aligned KPIs",
      "Accelerate time-to-value for new capabilities by turning platform updates into planned innovation cycles",
      "Reduce 'innovation debt' and keep the solution evergreen through predictable, low-risk adoption of new features",
      "Improve alignment between business strategy and technology roadmap, enabling IT to act as a driver of growth",
      "Increase utilisation of existing platform capabilities, unlocking value from functionality already available but underused",
      "Reduce risk and cost by proactively identifying optimisation opportunities in security, performance and licensing",
      "Improve organisational readiness for transformation with structured governance, adoption support and capability building",
    ],
    risksAndInefficiencies: [
      "Strengthening your innovation pipeline and accelerating time to value",
      "Using data and insights to guide investment and prioritisation",
      "Continuing to modernise older areas of the landscape before they hinder progress",
      "Maintaining alignment between business goals, product roadmaps and operational reality",
      "Reviewing governance and operating models so they scale as you grow",
    ],
    nextSteps: [],
  },
};
export function MaturityRecommendations({ businessFocus }: MaturityRecommendationsProps) {
  const content = maturityContentMap[businessFocus];
  return (
    <Card className="max-w-4xl mx-auto shadow-elevated mb-8">
      <CardHeader className="text-center border-b">
        <CardTitle className="text-3xl font-bold">{content.headline}</CardTitle>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mt-2">{content.description}</p>
        <div className="flex items-center justify-center gap-3 mt-4">
          <div className="p-2 rounded-full bg-primary/10 text-primary">{content.icon}</div>
          <Badge variant="secondary" className="text-sm font-medium">
            Maturity level: {content.title} ({content.maturityRange})
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {/* What your results mean */}
        <div>
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            What your results mean
          </h3>
          <p className="text-muted-foreground leading-relaxed">{content.whatItMeans}</p>
        </div>

        {/* What needs to be in place */}
        <div>
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            What needs to be in place
          </h3>
          <ul className="space-y-2">
            {content.whatNeedsToBeInPlace.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Outcomes you should expect */}
        <div className="bg-primary/5 p-5 rounded-lg">
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            Outcomes you could expect
            <ArrowRight className="h-5 w-5 text-primary" />
            Outcomes you should expect
          </h3>
          <ul className="space-y-2">
            {content.outcomes.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                <span className="text-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Risks and inefficiencies */}
        <div className="bg-destructive/5 p-5 rounded-lg">
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            {businessFocus === "optimisation_innovation" ? "What to pay attention to" : "Risks and inefficiencies"}
          </h3>
          <ul className="space-y-2">
            {content.risksAndInefficiencies.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-destructive mt-1">•</span>
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Next steps (only for cost_optimisation and stability_compliance) */}
        {content.nextSteps.length > 0 && (
          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <ArrowRight className="h-5 w-5 text-primary" />
              What your next step can be
            </h3>
            <ul className="space-y-2">
              {content.nextSteps.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
