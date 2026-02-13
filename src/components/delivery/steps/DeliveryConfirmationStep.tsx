import { CheckCircle, MapPin, Package, Clock, CreditCard, Loader2 } from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { motion } from 'motion/react';

interface DeliveryConfirmationStepProps {
  data: any;
  onNext: () => void;
  onBack: () => void;
  isSubmitting?: boolean;
}

export function DeliveryConfirmationStep({ data, onNext, onBack, isSubmitting }: DeliveryConfirmationStepProps) {
  const handleConfirm = () => {
    onNext();
  };

  const categoryTranslations: Record<string, string> = {
    general: 'Звичайна',
    documents: 'Документи',
    electronics: 'Електроніка',
    clothing: 'Одяг',
    food: 'Їжа',
    fragile: 'Крихке'
  };

  const dimensionTranslations: Record<string, string> = {
    small: 'Мала (до 30см)',
    medium: 'Середня (до 50см)',
    large: 'Велика (до 80см)',
    custom: 'Свій розмір'
  };

  const droneTypeTranslations: Record<string, string> = {
    standard: 'Стандартний',
    express: 'Швидкісний',
    heavy: 'Вантажний'
  };

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-[#00f0ff] blur-3xl opacity-30 rounded-full" />
            <div className="relative bg-gradient-to-br from-[#00f0ff] to-[#0080ff] p-6 rounded-full">
              <CheckCircle className="w-16 h-16 text-white" />
            </div>
          </div>
        </motion.div>

        <h1 className="text-3xl text-white text-center mb-2">Підтвердження</h1>
        <p className="text-gray-400 text-center mb-8">Перевірте деталі вашого замовлення</p>

        <div className="space-y-4">
          <Card variant="default" padding="md">
            <div className="flex items-start gap-3">
              <Package className="w-5 h-5 text-[#00f0ff] flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-400 text-sm mb-1">Тип посилки</p>
                <p className="text-white capitalize">
                    {categoryTranslations[data.packageDetails?.category] || data.packageDetails?.category || 'Звичайна'}
                </p>
                <p className="text-gray-300 text-sm mt-1">
                  {data.packageDetails?.weight || 0} кг • {dimensionTranslations[data.packageDetails?.dimensions] || data.packageDetails?.dimensions || 'Н/Д'}
                </p>
                {data.packageDetails?.isFragile && (
                  <span className="inline-block mt-2 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded border border-red-500/30">
                    Крихке
                  </span>
                )}
              </div>
            </div>
          </Card>

          <Card variant="default" padding="md">
            <div className="flex items-start gap-3 mb-4">
              <MapPin className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-400 text-sm mb-1">Звідки</p>
                <p className="text-white">{data.senderAddress?.address || 'Виберіть адресу відправника'}</p>
                {data.senderAddress?.details && (
                  <p className="text-gray-400 text-xs mt-0.5">{data.senderAddress.details}</p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#00f0ff] flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-400 text-sm mb-1">Куди</p>
                <p className="text-white">{data.recipientAddress?.address || 'Виберіть адресу одержувача'}</p>
                {data.recipientAddress?.details && (
                  <p className="text-gray-400 text-xs mt-0.5">{data.recipientAddress.details}</p>
                )}
                <div className="mt-2 pt-2 border-t border-white/5">
                  <p className="text-gray-300 text-sm">{data.recipientInfo?.name}</p>
                  <p className="text-gray-400 text-xs">{data.recipientInfo?.phone}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card variant="default" padding="md">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-400 text-sm mb-1">Швидкість доставки</p>
                <p className="text-white capitalize">{droneTypeTranslations[data.droneType] || data.droneType || 'Standard'} Дрон</p>
                <p className="text-gray-300 text-sm mt-1 capitalize">Стандартна доставка</p>
              </div>
            </div>
          </Card>

          <Card variant="gradient" padding="md">
            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-[#00f0ff] flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-400 text-sm mb-1">Орієнтовна вартість</p>
                <p className="text-[#00f0ff] text-2xl font-bold mt-1">₴{data.price?.toFixed(2) || '0.00'}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-4">
        <Button 
          fullWidth 
          size="md" 
          onClick={handleConfirm}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Обробка...
            </span>
          ) : 'Підтвердити замовлення'}
        </Button>
      </div>
    </div>
  );
}
