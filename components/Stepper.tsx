
import React from 'react';
import '../src/styles/Stepper.css'; // ดึง CSS ของ Stepper เข้ามา

interface StepperProps {
    currentStep: number;
    steps: { label: string }[];
}

const Stepper: React.FC<StepperProps> = ({ currentStep, steps }) => (
    <div className="stepper-container">
        {steps.map((step, index) => (
            <React.Fragment key={index}>
                <div className={`step ${index + 1 <= currentStep ? 'completed' : ''} ${index + 1 === currentStep ? 'current' : ''}`}>
                    <div className="step-icon">
                        {/* ใช้เครื่องหมายถูก (✓) หรือตัวเลขตามลอจิกเดิม */}
                        {index + 1 <= currentStep ? '✓' : index + 1}
                    </div>
                    <div className="step-label">{step.label}</div>
                </div>
                {index < steps.length - 1 && (
                    <div className={`step-line ${index + 1 < currentStep ? 'completed' : ''}`}></div>
                )}
            </React.Fragment>
        ))}
    </div>
);

export default Stepper;