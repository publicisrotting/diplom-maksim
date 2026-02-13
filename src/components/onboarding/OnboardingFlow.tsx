import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, Shield, MapPin, Zap, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';

interface OnboardingFlowProps {
  onComplete: () => void;
}

const slides = [
  {
    icon: Plane,
    title: 'Доставка дронами',
    description: 'Отримайте ваші посилки за 15 хвилин або швидше з нашим автономним флотом квадрокоптерів',
    color: 'from-[#00f0ff] to-[#0080ff]',
    imageUrl: 'https://images.unsplash.com/photo-1697908835293-a18e6b23896a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmdXR1cmlzdGljJTIwZHJvbmUlMjBuaWdodHxlbnwxfHx8fDE3NjQ0MzAxMDh8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    icon: Zap,
    title: 'Швидка доставка',
    description: 'Ваш дрон вилітає за лічені хвилини після замовлення. До 15 кг вантажу на відстань до 10 км',
    color: 'from-yellow-500 to-orange-500',
    imageUrl: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkcm9uZSUyMHNlY3VyaXR5fGVufDF8fHx8MTczMzg2MTQ4N3ww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    icon: MapPin,
    title: 'Відстеження в реальному часі',
    description: 'Слідкуйте за вашим дроном на карті в прямому ефірі з точним розрахунком часу прибуття',
    color: 'from-green-500 to-emerald-500',
    imageUrl: 'https://images.unsplash.com/photo-1569163139394-de4798aa62b0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYXAlMjB0cmFja2luZ3xlbnwxfHx8fDE3MzM4NjE0ODd8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    icon: Shield,
    title: 'Безпечно і надійно',
    description: 'Передова AI-навігація та багаторівнева система безпеки гарантують схоронність вашого вантажу',
    color: 'from-purple-500 to-pink-500',
    imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlY28lMjBmcmllbmRseSUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzMzODYxNDg3fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
];

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const slide = slides[currentSlide];
  const SlideIcon = slide.icon;

  return (
    <div className="relative h-screen w-full bg-[#0a0e1a] overflow-hidden">
      {/* Skip Button */}
      {currentSlide < slides.length - 1 && (
        <button
          onClick={handleSkip}
          className="absolute top-6 right-6 z-20 text-gray-400 hover:text-white transition-colors"
        >
          Пропустити
        </button>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -300 }}
          transition={{ duration: 0.3 }}
          className="h-full flex flex-col"
        >
          {/* Image Section */}
          <div className="relative h-1/2">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.imageUrl})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e1a]/50 via-[#0a0e1a]/70 to-[#0a0e1a]" />
            
            {/* Icon */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
              <div className="relative">
                <div className="absolute inset-0 blur-2xl opacity-50 bg-gradient-to-br ${slide.color} rounded-full scale-150" />
                <div className={`relative bg-gradient-to-br ${slide.color} p-6 rounded-3xl shadow-2xl`}>
                  <SlideIcon className="w-16 h-16 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="flex-1 flex flex-col justify-between px-6 pt-20 pb-8">
            <div className="text-center">
              <h2 className="text-3xl mb-4 text-white">
                {slide.title}
              </h2>
              <p className="text-gray-400 text-lg max-w-sm mx-auto">
                {slide.description}
              </p>
            </div>

            {/* Progress Dots */}
            <div>
              <div className="flex justify-center gap-2 mb-8">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-2 rounded-full transition-all ${
                      index === currentSlide
                        ? 'w-8 bg-[#00f0ff]'
                        : 'w-2 bg-gray-600'
                    }`}
                  />
                ))}
              </div>

              {/* Next Button */}
              <Button
                fullWidth
                size="lg"
                onClick={handleNext}
                icon={currentSlide === slides.length - 1 ? undefined : <ChevronRight className="w-5 h-5" />}
              >
                {currentSlide === slides.length - 1 ? 'Почати' : 'Далі'}
              </Button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}