import { Weight, Ruler, Camera, FileText, ArrowLeft, Package, AlertTriangle } from 'lucide-react';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { useState } from 'react';

interface PackageDetailsStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function PackageDetailsStep({ data, onNext, onBack }: PackageDetailsStepProps) {
  const [weight, setWeight] = useState(data.packageDetails?.weight || '');
  const [size, setSize] = useState(data.packageDetails?.dimensions || 'medium');
  const [description, setDescription] = useState(data.packageDetails?.description || '');
  const [category, setCategory] = useState(data.packageDetails?.category || 'general');
  const [isFragile, setIsFragile] = useState(data.packageDetails?.isFragile || false);

  const sizes = [
    { id: 'small', label: 'Малий', dimensions: '20x15x10 см', icon: '📦' },
    { id: 'medium', label: 'Середній', dimensions: '30x25x20 см', icon: '📦' },
    { id: 'large', label: 'Великий', dimensions: '40x35x30 см', icon: '📦' },
  ];

  const categories = [
    { id: 'general', label: 'Загальне' },
    { id: 'documents', label: 'Документи' },
    { id: 'electronics', label: 'Електроніка' },
    { id: 'food', label: 'Їжа' },
    { id: 'medical', label: 'Ліки' },
  ];

  const handleNext = () => {
    onNext({
      packageDetails: {
        weight: parseFloat(weight),
        dimensions: size,
        description,
        category,
        isFragile
      }
    });
  };

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl text-white mb-2">
          Деталі посилки
        </h1>
        <p className="text-gray-400 mb-8">
          Розкажіть нам про вашу посилку
        </p>

        <div className="space-y-6">
          {/* Weight Input */}
          <Card variant="default" padding="md">
            <div className="flex items-center gap-3 mb-4">
              <Weight className="w-5 h-5 text-[#00f0ff]" />
              <h3 className="text-white">Вага посилки</h3>
            </div>
            <div className="flex items-center gap-4">
              <Input
                type="number"
                placeholder="0.0"
                value={weight}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    setWeight('');
                    return;
                  }
                  const numVal = parseFloat(val);
                  if (numVal >= 0 && numVal <= 15) {
                    setWeight(val);
                  }
                }}
                max="15"
                step="0.1"
                className="flex-1"
              />
              <span className="text-gray-400">кг</span>
            </div>
            <div className="mt-3 flex justify-between items-center">
              <p className="text-gray-400 text-sm">Максимум: 15 кг</p>
              <div className="flex-1 mx-4 h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] rounded-full transition-all"
                  style={{ width: `${(parseFloat(weight || '0') / 15) * 100}%` }}
                />
              </div>
            </div>
          </Card>

          {/* Category Selection */}
          <Card variant="default" padding="md">
            <div className="flex items-center gap-3 mb-4">
              <Package className="w-5 h-5 text-[#00f0ff]" />
              <h3 className="text-white">Категорія</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-2 rounded-xl text-sm transition-colors ${
                    category === cat.id
                      ? 'bg-[#00f0ff] text-[#0a0e1a]'
                      : 'bg-[#1a1f2e] text-gray-400 border border-[#00f0ff]/20'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </Card>

          {/* Size Selection */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Ruler className="w-5 h-5 text-[#00f0ff]" />
              <h3 className="text-white">Розмір посилки</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {sizes.map((sizeOption) => (
                <Card
                  key={sizeOption.id}
                  variant={size === sizeOption.id ? 'gradient' : 'default'}
                  padding="md"
                  onClick={() => setSize(sizeOption.id)}
                  hoverable
                  className={`text-center ${size === sizeOption.id ? 'border-[#00f0ff]' : ''}`}
                >
                  <div className="text-3xl mb-2">{sizeOption.icon}</div>
                  <p className="text-white text-sm mb-1">{sizeOption.label}</p>
                  <p className="text-gray-400 text-xs">{sizeOption.dimensions}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Fragile Toggle */}
          <div 
            onClick={() => setIsFragile(!isFragile)}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-colors cursor-pointer ${
              isFragile 
                ? 'bg-yellow-500/10 border-yellow-500' 
                : 'bg-[#141824] border-[#00f0ff]/20'
            }`}
          >
            <div className={`p-2 rounded-lg ${isFragile ? 'bg-yellow-500/20' : 'bg-[#1a1f2e]'}`}>
              <AlertTriangle className={`w-5 h-5 ${isFragile ? 'text-yellow-500' : 'text-gray-400'}`} />
            </div>
            <div className="flex-1">
              <p className={`font-medium ${isFragile ? 'text-yellow-500' : 'text-white'}`}>Тендітний вантаж</p>
              <p className="text-gray-400 text-xs">Потребує обережного поводження</p>
            </div>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
              isFragile ? 'border-yellow-500 bg-yellow-500' : 'border-gray-600'
            }`}>
              {isFragile && <div className="w-2 h-2 bg-[#0a0e1a] rounded-full" />}
            </div>
          </div>

          {/* Description */}
          <Card variant="default" padding="md">
            <div className="flex items-center gap-3 mb-4">
                <FileText className="w-5 h-5 text-[#00f0ff]" />
                <h3 className="text-white">Опис (необов'язково)</h3>
            </div>
            <Input
                placeholder="Що всередині?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-3">
        <Button
          fullWidth
          size="sm"
          onClick={handleNext}
          disabled={!weight}
        >
          Продовжити
        </Button>
      </div>
    </div>
  );
}