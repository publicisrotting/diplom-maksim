import { FileText, UtensilsCrossed, Package, HeartPulse, Gift, Box } from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

interface DeliveryTypeStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function DeliveryTypeStep({ data, onNext, onBack }: DeliveryTypeStepProps) {
  const [selectedType, setSelectedType] = useState(data.packageDetails?.category || 'general');

  const deliveryTypes = [
    {
      id: 'documents',
      icon: FileText,
      title: 'Документи',
      description: 'Папери, контракти, сертифікати',
      color: 'text-blue-400 bg-blue-400/20',
    },
    {
      id: 'food',
      icon: UtensilsCrossed,
      title: 'Їжа',
      description: 'Гаряча їжа, продукти',
      color: 'text-orange-400 bg-orange-400/20',
    },
    {
      id: 'general',
      icon: Package,
      title: 'Посилка',
      description: 'Стандартні пакунки',
      color: 'text-[#00f0ff] bg-[#00f0ff]/20',
    },
    {
      id: 'fragile',
      icon: Gift,
      title: 'Крихке',
      description: 'Делікатні речі, подарунки',
      color: 'text-pink-400 bg-pink-400/20',
    },
    {
      id: 'medical',
      icon: HeartPulse,
      title: 'Медичне',
      description: 'Ліки, медичне приладдя',
      color: 'text-green-400 bg-green-400/20',
    },
    {
      id: 'other',
      icon: Box,
      title: 'Інше',
      description: 'Інші предмети',
      color: 'text-purple-400 bg-purple-400/20',
    },
  ];

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl text-white mb-2">
          Що ви відправляєте?
        </h1>
        <p className="text-gray-400 mb-8">
          Виберіть тип предмету для доставки
        </p>

        <div className="grid grid-cols-2 gap-4">
          {deliveryTypes.map((type) => {
            const TypeIcon = type.icon;
            const isSelected = selectedType === type.id;

            return (
              <Card
                key={type.id}
                variant={isSelected ? 'gradient' : 'default'}
                padding="md"
                onClick={() => setSelectedType(type.id)}
                hoverable
                className={`relative ${isSelected ? 'border-[#00f0ff]' : ''}`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 w-6 h-6 bg-[#00f0ff] rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-[#0a0e1a] rounded-full" />
                  </div>
                )}
                <div className={`p-3 rounded-xl ${type.color} inline-flex mb-3`}>
                  <TypeIcon className="w-6 h-6" />
                </div>
                <p className="text-white mb-1">{type.title}</p>
                <p className="text-gray-400 text-sm">{type.description}</p>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-3">
        <Button
          fullWidth
          size="sm"
          onClick={() => onNext({ 
            packageDetails: { 
              ...data.packageDetails, 
              category: selectedType 
            } 
          })}
          disabled={!selectedType}
        >
          Продовжити
        </Button>
      </div>
    </div>
  );
}