import { Zap, Clock, Box, ArrowLeft } from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useState } from 'react';

interface DroneOptionsStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function DroneOptionsStep({ data, onNext, onBack }: DroneOptionsStepProps) {
  const [selectedOption, setSelectedOption] = useState(data.droneType || 'standard');

  const options = [
    {
      id: 'standard',
      icon: Clock,
      title: 'Стандартний дрон',
      time: '15-20 хв',
      price: 'Включено',
      extraCost: 0,
      color: 'text-[#00f0ff] bg-[#00f0ff]/20',
      description: 'Оптимальний вибір для звичайних посилок',
      recommended: true,
    },
    {
      id: 'speed',
      icon: Zap,
      title: 'Швидкісний дрон',
      time: '10 хв',
      price: '+₴50',
      extraCost: 50,
      color: 'text-yellow-400 bg-yellow-400/20',
      description: 'Для термінових доставок',
    },
    {
      id: 'cargo',
      icon: Box,
      title: 'Вантажний дрон',
      time: '20-30 хв',
      price: '+₴100',
      extraCost: 100,
      color: 'text-purple-400 bg-purple-400/20',
      description: 'Для важких або габаритних посилок',
    },
  ];

  const handleNext = () => {
    onNext({ droneType: selectedOption });
  };

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl text-white mb-2">Виберіть дрон</h1>
        <p className="text-gray-400 mb-8">Оберіть тип дрона для доставки</p>

        <div className="space-y-4">
          {options.map((option) => {
            const OptionIcon = option.icon;
            const isSelected = selectedOption === option.id;

            return (
              <Card
                key={option.id}
                variant={isSelected ? 'gradient' : 'default'}
                padding="md"
                onClick={() => setSelectedOption(option.id)}
                hoverable
                className={`relative ${isSelected ? 'border-[#00f0ff]' : ''}`}
              >
                {option.recommended && !isSelected && (
                  <div className="absolute -top-2 left-4 bg-gradient-to-r from-[#00f0ff] to-[#0080ff] px-3 py-1 rounded-full text-xs text-[#0a0e1a]">
                    Рекомендовано
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${option.color}`}>
                    <OptionIcon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white">{option.title}</p>
                      <span className="text-gray-400 text-sm">•</span>
                      <p className="text-gray-400 text-sm">{option.time}</p>
                    </div>
                    <p className="text-gray-400 text-sm">{option.description}</p>
                  </div>
                  <div className="text-right">
                    <p className={isSelected ? 'text-[#00f0ff]' : 'text-white'}>{option.price}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-3">
        <Button
          fullWidth
          size="sm"
          onClick={handleNext}
          disabled={!selectedOption}
        >
          Продовжити
        </Button>
      </div>
    </div>
  );
}