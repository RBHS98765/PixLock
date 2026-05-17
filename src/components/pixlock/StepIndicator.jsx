import { Check } from 'lucide-react';

export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className="flex items-center justify-center gap-0">
      {steps.map((step, index) => {
        const isDone = index < currentStep;
        const isActive = index === currentStep;
        return (
          <div key={index} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-nunito font-700 transition-all duration-300
                  ${isDone ? 'bg-accent text-white shadow-md shadow-accent/30' : ''}
                  ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110' : ''}
                  ${!isDone && !isActive ? 'bg-muted text-muted-foreground' : ''}
                `}
              >
                {isDone ? <Check size={16} /> : index + 1}
              </div>
              <span className={`mt-1.5 text-xs font-inter whitespace-nowrap
                ${isActive ? 'text-primary font-semibold' : 'text-muted-foreground'}
              `}>{step}</span>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-12 h-0.5 mb-5 mx-1 rounded transition-all duration-300
                ${index < currentStep ? 'bg-accent' : 'bg-border'}
              `} />
            )}
          </div>
        );
      })}
    </div>
  );
}