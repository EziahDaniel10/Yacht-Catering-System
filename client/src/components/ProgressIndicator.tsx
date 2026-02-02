import { Check } from "lucide-react";

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps?: number;
}

const steps = [
  { number: 1, label: "Select Package" },
  { number: 2, label: "Choose Menu" },
  { number: 3, label: "Event Details" },
  { number: 4, label: "Review Quote" },
  { number: 5, label: "Pay Deposit" },
];

export function ProgressIndicator({ currentStep, totalSteps = 5 }: ProgressIndicatorProps) {
  return (
    <div className="w-full py-6 px-4" data-testid="progress-indicator">
      <div className="max-w-3xl mx-auto">
        {/* Mobile view - just show current step */}
        <div className="md:hidden text-center">
          <p className="text-sm text-muted-foreground">Step {currentStep} of {totalSteps}</p>
          <p className="font-serif text-lg font-medium mt-1">{steps[currentStep - 1]?.label}</p>
        </div>
        
        {/* Desktop view - full progress bar */}
        <div className="hidden md:flex items-center justify-between">
          {steps.map((step, index) => {
            const isCompleted = currentStep > step.number;
            const isCurrent = currentStep === step.number;
            const isLast = index === steps.length - 1;
            
            return (
              <div key={step.number} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium
                      transition-all duration-300
                      ${isCompleted 
                        ? "bg-primary text-primary-foreground" 
                        : isCurrent 
                          ? "bg-primary text-primary-foreground ring-4 ring-primary/20" 
                          : "bg-muted text-muted-foreground"
                      }
                    `}
                    data-testid={`step-${step.number}-indicator`}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : step.number}
                  </div>
                  <span 
                    className={`
                      mt-2 text-xs font-medium text-center whitespace-nowrap
                      ${isCurrent || isCompleted ? "text-foreground" : "text-muted-foreground"}
                    `}
                  >
                    {step.label}
                  </span>
                </div>
                
                {!isLast && (
                  <div 
                    className={`
                      flex-1 h-0.5 mx-4 mt-[-1.5rem] transition-colors duration-300
                      ${isCompleted ? "bg-primary" : "bg-muted"}
                    `}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
