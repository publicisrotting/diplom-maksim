import { DollarSign, Package, Zap, MapPin, ArrowLeft } from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';

interface PriceBreakdownStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function PriceBreakdownStep({ data, onNext, onBack }: PriceBreakdownStepProps) {
  const basePrice = 200;
  const weight = data.packageDetails?.weight || 0;
  const weightCharge = weight * 15;
  const droneType = data.droneType || 'standard';
  const droneCharge = droneType === 'speed' ? 50 : droneType === 'cargo' ? 100 : 0;
  const total = basePrice + weightCharge + droneCharge;

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl text-white mb-2">Вартість доставки</h1>
        <p className="text-gray-400 mb-8">Перегляньте деталі вартості</p>

        <Card variant="gradient" padding="lg" className="mb-6">
          <div className="text-center mb-6">
            <p className="text-gray-400 mb-2">Загальна сума</p>
            <h2 className="text-5xl text-[#00f0ff]">₴{total.toFixed(2)}</h2>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-gray-300">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                <span>Базова вартість</span>
              </div>
              <span>₴{basePrice.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between text-gray-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>За вагу ({weight} кг)</span>
              </div>
              <span>₴{weightCharge.toFixed(2)}</span>
            </div>
            
            {droneCharge > 0 && (
              <div className="flex justify-between text-gray-300">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  <span>Дрон ({droneType === 'speed' ? 'Швидкісний' : 'Вантажний'})</span>
                </div>
                <span>+₴{droneCharge.toFixed(2)}</span>
              </div>
            )}
            
            <div className="border-t border-[#00f0ff]/20 pt-4 flex justify-between text-white">
              <span className="font-semibold">Разом</span>
              <span className="text-[#00f0ff] font-semibold">₴{total.toFixed(2)}</span>
            </div>
          </div>
        </Card>

        <Card variant="default" padding="md">
          <div className="flex items-start gap-3">
            <DollarSign className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white mb-1">Знижка з SkyDrop Premium</p>
              <p className="text-gray-400 text-sm">Отримайте 20% знижки на всі доставки з нашою підпискою</p>
              <button className="text-[#00f0ff] text-sm mt-2 hover:underline">Дізнатися більше →</button>
            </div>
          </div>
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-3">
        <Button fullWidth size="sm" onClick={() => onNext({ price: total })}>
          Продовжити до оплати
        </Button>
      </div>
    </div>
  );
}