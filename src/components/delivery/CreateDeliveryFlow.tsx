import { useState } from 'react';
import { DeliveryTypeStep } from './steps/DeliveryTypeStep';
import { SenderAddressStep } from './steps/SenderAddressStep';
import { RecipientAddressStep } from './steps/RecipientAddressStep';
import { PackageDetailsStep } from './steps/PackageDetailsStep';
import { DroneOptionsStep } from './steps/DroneOptionsStep';
import { PriceBreakdownStep } from './steps/PriceBreakdownStep';
import { PaymentSelectionStep } from './steps/PaymentSelectionStep';
import { DeliveryConfirmationStep } from './steps/DeliveryConfirmationStep';

interface CreateDeliveryFlowProps {
  onComplete: () => void;
  onBack: () => void;
}

export interface DeliveryData {
  senderAddress: {
    address: string;
    lat?: number;
    lng?: number;
    details?: string;
  };
  recipientAddress: {
    address: string;
    lat?: number;
    lng?: number;
    details?: string;
  };
  recipientInfo: {
    name: string;
    phone: string;
    email?: string;
  };
  packageDetails: {
    weight: number;
    category: string;
    description: string;
    dimensions: string;
    isFragile: boolean;
  };
  droneType: string;
  paymentMethod: string;
  price: number;
  scheduledTime?: Date;
}

export function CreateDeliveryFlow({ onComplete, onBack }: CreateDeliveryFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [deliveryData, setDeliveryData] = useState<Partial<DeliveryData>>({
    packageDetails: {
      weight: 1,
      category: 'general',
      description: '',
      dimensions: 'small',
      isFragile: false
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    { component: DeliveryTypeStep, title: 'Тип доставки' },
    { component: SenderAddressStep, title: 'Адреса відправника' },
    { component: RecipientAddressStep, title: 'Адреса одержувача' },
    { component: PackageDetailsStep, title: 'Деталі посилки' },
    { component: DroneOptionsStep, title: 'Опції дрона' },
    { component: PriceBreakdownStep, title: 'Вартість' },
    { component: PaymentSelectionStep, title: 'Оплата' },
    { component: DeliveryConfirmationStep, title: 'Підтвердження' },
  ];

  const handleNext = async (data: Partial<DeliveryData>) => {
    const updatedData = { ...deliveryData, ...data };
    setDeliveryData(updatedData);

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Final step - submit data
      await submitDelivery(updatedData);
    }
  };

  const submitDelivery = async (data: Partial<DeliveryData>) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        onComplete();
      } else {
        console.error('Failed to create delivery');
        // Handle error (maybe show a toast)
      }
    } catch (error) {
      console.error('Error creating delivery:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-[#0a0e1a]">
      {/* Progress Bar */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 border-b border-[#00f0ff]/10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-sm">
              Крок {currentStep + 1} з {steps.length}
            </p>
            <p className="text-gray-400 text-sm">{steps[currentStep].title}</p>
          </div>
          <div className="h-2 bg-[#141824] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Step Content */}
      <CurrentStepComponent
        data={deliveryData}
        onNext={handleNext}
        onBack={handlePrevious}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}