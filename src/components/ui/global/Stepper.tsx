interface StepperProps {
  currentStep: number;
  totalSteps: number;
  stepLabels?: string[];
}

function Stepper({ currentStep, totalSteps, stepLabels }: StepperProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {/* Lines between circles - only show between steps */}
        {Array.from({ length: totalSteps - 1 }).map((_, index) => {
          const segmentStartStep = index + 1;
          const isSegmentCompleted = segmentStartStep < currentStep;
          
          // Calculate position: each step container is 1/totalSteps wide
          // Line connects from center of current circle to center of next circle
          // Circle centers are at: (index + 0.5) / totalSteps * 100%
          // Line starts slightly after first circle center and ends slightly before next circle center
          const circle1Center = ((index + 0.5) / totalSteps) * 100;
          const circle2Center = ((index + 1.5) / totalSteps) * 100;
          
          // Line starts after circle 1 (add ~12px for circle radius) and ends before circle 2
          // Assuming container width, we'll use a small offset
          const lineStart = circle1Center + 2; // Small offset after first circle
          const lineEnd = circle2Center - 2; // Small offset before second circle
          const lineLeft = `${lineStart}%`;
          const lineWidth = `${lineEnd - lineStart}%`;
          
          return (
            <div
              key={`line-${segmentStartStep}`}
              className={`absolute top-2.5 h-[1.5px] -z-10 transition-all duration-500 ease-in-out ${
                isSegmentCompleted ? 'bg-green-500' : 'bg-borderColor'
              }`}
              style={{
                left: lineLeft,
                width: lineWidth,
              }}
            />
          );
        })}

        {/* Steps */}
        {Array.from({ length: totalSteps }).map((_, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          const label = stepLabels?.[index] || `Step ${stepNumber}`;

          return (
            <div key={stepNumber} className="flex flex-col items-center flex-1 relative z-10">
              {/* Step circle */}
              <div
                className={`
                  w-5 h-5 rounded-full flex items-center justify-center
                  font-semibold text-xs transition-all duration-300
                  ${
                    isCompleted
                      ? "bg-green-500 text-white"
                      : isActive
                      ? "bg-green-500 text-white"
                      : "bg-transparent border border-borderColor text-text-label2"
                  }
                `}
              >
                {isCompleted ? (
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  stepNumber
                )}
              </div>

              {/* Step name */}
              <div className="mt-1 text-center max-w-[140px]">
                <p
                  className={`
                    text-[10px] font-medium transition-colors duration-300
                    ${
                      isCompleted
                        ? "text-green-500"
                        : isActive
                        ? "text-green-500"
                        : "text-text-label2"
                    }
                  `}
                >
                  {label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Stepper;

