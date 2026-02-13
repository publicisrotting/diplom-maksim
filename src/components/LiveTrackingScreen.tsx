import { ArrowLeft, Plane, MapPin, Clock, Star, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from './ui/Button';
import { motion } from 'motion/react';

interface LiveTrackingScreenProps {
  onBack: () => void;
}

export function LiveTrackingScreen({ onBack }: LiveTrackingScreenProps) {
  const [status, setStatus] = useState<'preparing' | 'in-flight' | 'delivered'>('preparing');
  const [timeLeft, setTimeLeft] = useState(30); // 30 seconds for demo
  const [activeDeliveryId, setActiveDeliveryId] = useState<string | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Fetch active delivery to get ID
    const fetchActiveDelivery = async () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries`, {
          headers: { token: `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          // Find active delivery
           const active = data.find((d: any) => 
            ['pending', 'finding_drone', 'pickup', 'in_transit'].includes(d.status)
          );
          if (active) {
            setActiveDeliveryId(active._id);
          }
        }
      } catch (err) {
        console.error("Error fetching deliveries:", err);
      }
    };

    fetchActiveDelivery();
  }, []);

  useEffect(() => {
    const totalTime = 30;
    
    // Countdown timer
    const countdownTimer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownTimer);
  }, []);

  useEffect(() => {
    // Update status based on timeLeft
    if (timeLeft > 25) {
      if (status !== 'preparing') setStatus('preparing');
    } else if (timeLeft > 0) {
      if (status !== 'in-flight') setStatus('in-flight');
    } else if (timeLeft === 0) {
      if (status !== 'delivered') {
        setStatus('delivered');
        handleDeliveryComplete();
      }
    }
  }, [timeLeft, status]);

  const handleDeliveryComplete = async () => {
    setShowRatingModal(true);
    
    if (activeDeliveryId) {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        await fetch(`${import.meta.env.VITE_API_URL}/deliveries/${activeDeliveryId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'token': `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'delivered' })
        });
      } catch (err) {
        console.error("Failed to update delivery status", err);
      }
    }
  };

  const submitRating = async () => {
    setIsSubmitting(true);
    if (activeDeliveryId) {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        await fetch(`${import.meta.env.VITE_API_URL}/deliveries/${activeDeliveryId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'token': `Bearer ${token}`
          },
          body: JSON.stringify({ rating, feedback })
        });
      } catch (err) {
        console.error("Failed to submit rating", err);
      }
    }
    setIsSubmitting(false);
    setShowRatingModal(false);
    onBack(); // Go back to home
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const getStatusColor = () => {
    switch (status) {
      case 'preparing': return 'text-yellow-400';
      case 'in-flight': return 'text-[#00f0ff]';
      case 'delivered': return 'text-green-400';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'preparing': return 'Підготовка замовлення';
      case 'in-flight': return 'Дрон у польоті';
      case 'delivered': return 'Успішно доставлено';
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] relative">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Відстеження в реальному часі</h3>
      </div>

      {/* Map Area */}
      <div className="relative h-[50vh] bg-gradient-to-br from-[#141824] to-[#1a1f2e] overflow-hidden">
        {/* Simulated Map Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-20">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute border-l border-t border-gray-600"
                style={{
                  left: `${(i % 5) * 20}%`,
                  top: `${Math.floor(i / 5) * 25}%`,
                  width: '20%',
                  height: '25%',
                }}
              />
            ))}
          </div>
        </div>

        {/* Route Line */}
        <svg className="absolute inset-0 w-full h-full">
          <defs>
            <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0080ff" stopOpacity="0.8" />
            </linearGradient>
          </defs>
          <path
            d="M 50 400 Q 150 300, 250 200 T 350 100"
            stroke="url(#route-gradient)"
            strokeWidth="4"
            fill="none"
            strokeDasharray="10,5"
          />
        </svg>

        {/* Destination Marker */}
        <div className="absolute left-12 bottom-12">
          <div className="relative">
            <div className="absolute inset-0 bg-[#00f0ff] blur-xl opacity-50 animate-pulse" />
            <div className="relative bg-[#00f0ff] p-3 rounded-full">
              <MapPin className="w-6 h-6 text-[#0a0e1a]" />
            </div>
          </div>
        </div>

        {/* Drone Marker (animated) */}
        <motion.div 
          className="absolute z-10"
          initial={{ right: '3rem', top: '3rem' }}
          animate={{ 
            right: 'calc(100% - 4rem)', 
            top: 'calc(100% - 4rem)' 
          }}
          transition={{ 
            duration: 30, 
            ease: "linear"
          }}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-[#0080ff] blur-xl opacity-50 animate-pulse" />
            <div className="relative bg-gradient-to-br from-[#00f0ff] to-[#0080ff] p-4 rounded-full shadow-xl">
              <Plane className="w-8 h-8 text-white transform rotate-45" />
            </div>
          </div>
        </motion.div>

        {/* ETA Badge */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#0a0e1a]/90 backdrop-blur-sm px-6 py-3 rounded-full border border-[#00f0ff]/30">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#00f0ff]" />
            <span className="text-white">
              {minutes}:{seconds.toString().padStart(2, '0')} min
            </span>
          </div>
        </div>
      </div>

      {/* Status Info */}
      <div className="px-6 py-6">
        {/* Status Card */}
        <div className="bg-[#141824] rounded-2xl p-6 border border-[#00f0ff]/20 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className={`${getStatusColor()} mb-2`}>{getStatusText()}</h3>
              <p className="text-gray-400">Замовлення #{activeDeliveryId ? activeDeliveryId.slice(-6) : 'DEMO-123'}</p>
            </div>
            <div className="relative">
              <div className={`absolute inset-0 ${getStatusColor().replace('text-', 'bg-')} blur-xl opacity-30`} />
              <div className={`relative ${getStatusColor().replace('text-', 'bg-')} p-3 rounded-full`}>
                <Plane className="w-6 h-6 text-[#0a0e1a]" />
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${status === 'preparing' || status === 'in-flight' || status === 'delivered' ? 'bg-[#00f0ff]' : 'bg-gray-600'}`} />
              <div className="flex-1">
                <p className={`${status === 'preparing' || status === 'in-flight' || status === 'delivered' ? 'text-white' : 'text-gray-500'}`}>
                  Підготовка замовлення
                </p>
                <p className="text-gray-500 text-sm">Посилка запакована та завантажена</p>
              </div>
            </div>

            <div className="ml-1.5 w-0.5 h-8 bg-gray-700" />

            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${status === 'in-flight' || status === 'delivered' ? 'bg-[#00f0ff]' : 'bg-gray-600'}`} />
              <div className="flex-1">
                <p className={`${status === 'in-flight' || status === 'delivered' ? 'text-white' : 'text-gray-500'}`}>
                  У польоті
                </p>
                <p className="text-gray-500 text-sm">Дрон прямує до пункту призначення</p>
              </div>
            </div>

            <div className="ml-1.5 w-0.5 h-8 bg-gray-700" />

            <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${status === 'delivered' ? 'bg-green-400' : 'bg-gray-600'}`} />
              <div className="flex-1">
                <p className={`${status === 'delivered' ? 'text-white' : 'text-gray-500'}`}>
                  Доставлено
                </p>
                <p className="text-gray-500 text-sm">Посилка безпечно доставлена</p>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="bg-[#141824] rounded-2xl p-6 border border-[#00f0ff]/20 mb-6">
          <h3 className="text-white mb-4">Деталі доставки</h3>
          <div className="space-y-3 text-gray-400">
            <div className="flex justify-between">
              <span>Пункт призначення</span>
              <span className="text-white">123 Main Street, Apt 4B</span>
            </div>
            <div className="flex justify-between">
              <span>Відстань</span>
              <span className="text-white">2.8 km</span>
            </div>
            <div className="flex justify-between">
              <span>ID Дрона</span>
              <span className="text-[#00f0ff]">SKY-7842</span>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#141824] border border-[#00f0ff]/30 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => { setShowRatingModal(false); onBack(); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plane className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Замовлення доставлено!</h2>
              <p className="text-gray-400">Дрон успішно доставив вашу посилку.</p>
            </div>

            <div className="space-y-6">
              <div className="text-center">
                <p className="text-white mb-3">Оцініть доставку</p>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star 
                        className={`w-8 h-8 ${rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Ваш відгук (необов'язково)
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-lg p-3 text-white focus:outline-none focus:border-[#00f0ff]/50 transition-colors"
                  rows={3}
                  placeholder="Напишіть, як все пройшло..."
                />
              </div>

              <Button 
                onClick={submitRating}
                className="w-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-white py-3 rounded-xl font-medium hover:shadow-lg hover:shadow-[#00f0ff]/20 transition-all"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Відправка...' : 'Надіслати відгук'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
