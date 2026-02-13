import { ArrowLeft, MapPin, Clock, DollarSign, Weight, ChevronRight, Package, Calendar } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useState, useEffect } from 'react';

interface OrderDetailsScreenProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
  orderId?: string; // Optional order ID to fetch
}

export function OrderDetailsScreen({ onNavigate, onBack, orderId }: OrderDetailsScreenProps) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    } else {
      // If no orderId, maybe try to get the active one or last one? 
      // For now, let's fetch the last order as a fallback or just handle loading
      fetchLastOrder();
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries/${orderId}`, {
        headers: { token: `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrder(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLastOrder = async () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) return;
  
        const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries`, {
          headers: { token: `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
              // Get the most recent one
              setOrder(data[0]); 
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
  };

  if (loading) {
      return (
          <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center">
              <div className="text-[#00f0ff]">Завантаження...</div>
          </div>
      );
  }

  if (!order) {
      return (
        <div className="min-h-screen bg-[#0a0e1a] pb-24">
            <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
                <button onClick={onBack} className="text-[#00f0ff]">
                <ArrowLeft className="w-6 h-6" />
                </button>
                <h3 className="text-white">Деталі замовлення</h3>
            </div>
            <div className="p-6 text-center text-gray-400">
                Замовлення не знайдено
            </div>
        </div>
      );
  }

  const categoryTranslations: Record<string, string> = {
    general: 'Звичайна посилка',
    documents: 'Документи',
    electronics: 'Електроніка',
    clothing: 'Одяг',
    food: 'Їжа',
    fragile: 'Крихке'
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Очікує підтвердження';
      case 'finding_drone': return 'Пошук дрона';
      case 'pickup': return 'Дрон прямує до відправника';
      case 'in_transit': return 'В дорозі';
      case 'delivered': return 'Доставлено';
      case 'cancelled': return 'Скасовано';
      default: return status;
    }
  };

  const getDroneType = (type: string) => {
      const types: Record<string, string> = {
          standard: 'Стандартний',
          express: 'Експрес',
          heavy: 'Вантажний'
      };
      return types[type] || type;
  };

  const getPaymentMethod = (method: string) => {
      const methods: Record<string, string> = {
          card: 'Картка',
          cash: 'Готівка',
          apple_pay: 'Apple Pay',
          google_pay: 'Google Pay'
      };
      return methods[method] || method;
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Деталі замовлення</h3>
      </div>

      {/* Product Image */}
      <div className="px-6 py-6">
        <div className="relative h-64 rounded-3xl overflow-hidden bg-[#141824]">
          <ImageWithFallback
            src="https://i.imgur.com/4PJ1r9b.jpeg"
            alt="Product"
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4 bg-[#00f0ff] text-[#0a0e1a] px-4 py-2 rounded-full">
            <p className="text-sm capitalize">
                {categoryTranslations[order.packageDetails?.category] || order.packageDetails?.category || 'Посилка'}
            </p>
          </div>
          <div className="absolute bottom-4 left-4 bg-[#0a0e1a]/80 backdrop-blur-md px-4 py-2 rounded-xl border border-[#00f0ff]/20">
              <p className="text-[#00f0ff] text-sm font-medium">#{order.trackingNumber}</p>
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="px-6 mb-6">
        <h2 className="text-white mb-2 text-xl font-semibold">
            {categoryTranslations[order.packageDetails?.category] || 'Доставка'}
        </h2>
        <p className="text-gray-400">
            {order.packageDetails?.description || 'Без опису'}
        </p>
        <div className="mt-3 flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs border ${
                order.status === 'delivered' ? 'border-green-500/30 text-green-400 bg-green-500/10' :
                order.status === 'cancelled' ? 'border-red-500/30 text-red-400 bg-red-500/10' :
                'border-[#00f0ff]/30 text-[#00f0ff] bg-[#00f0ff]/10'
            }`}>
                {getStatusText(order.status)}
            </span>
            <span className="text-gray-500 text-sm flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(order.createdAt).toLocaleDateString('uk-UA')}
            </span>
        </div>
      </div>

      {/* Weight Info */}
      <div className="px-6 mb-6">
        <div className="bg-[#141824] rounded-2xl p-6 border border-[#00f0ff]/20">
          <div className="flex items-center gap-3 mb-4">
            <Weight className="w-5 h-5 text-[#00f0ff]" />
            <h3 className="text-white">Вага відправлення</h3>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-2xl text-white font-bold">{order.packageDetails?.weight || 0} <span className="text-sm text-gray-400 font-normal">кг</span></p>
          </div>
          <div className="mt-3 flex justify-between items-center">
            <p className="text-gray-400 text-sm">Максимум: 15 кг</p>
            <div className="flex-1 mx-4 h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] rounded-full transition-all"
                style={{ width: `${(Math.min(parseFloat(order.packageDetails?.weight || 0), 15) / 15) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Time / Drone Info */}
      <div className="px-6 mb-6">
        <div className="bg-gradient-to-r from-[#141824] to-[#1a1f2e] rounded-2xl p-6 border border-[#00f0ff]/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-[#00f0ff]/20 p-3 rounded-xl">
                <Clock className="w-6 h-6 text-[#00f0ff]" />
              </div>
              <div>
                <h3 className="text-white">Час доставки</h3>
                <p className="text-[#00f0ff]">≈ {order.estimatedDuration || '15 хв'}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm capitalize">{getDroneType(order.droneType || 'standard')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Address Info */}
      <div className="px-6 mb-6">
        <div className="bg-[#141824] rounded-2xl p-6 border border-[#00f0ff]/20">
          <div className="flex items-center gap-3 mb-4">
            <MapPin className="w-5 h-5 text-[#00f0ff]" />
            <h3 className="text-white">Маршрут</h3>
          </div>
          
          <div className="space-y-4">
            <div className="relative pl-6 border-l-2 border-gray-700 pb-4">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-gray-700 border-2 border-[#0a0e1a]" />
                <p className="text-gray-400 text-xs mb-1">Відправник</p>
                <p className="text-white text-sm">{order.senderAddress?.address}</p>
            </div>
            <div className="relative pl-6 border-l-2 border-[#00f0ff]">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#00f0ff] border-2 border-[#0a0e1a]" />
                <p className="text-gray-400 text-xs mb-1">Одержувач</p>
                <p className="text-white text-sm">{order.recipientAddress?.address}</p>
                <p className="text-gray-500 text-xs mt-1">{order.recipientInfo?.name} • {order.recipientInfo?.phone}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="px-6 mb-6">
        <div className="bg-[#141824] rounded-2xl p-6 border border-[#00f0ff]/20">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="w-5 h-5 text-[#00f0ff]" />
            <h3 className="text-white">Деталі оплати</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-400">
              <span>Спосіб оплати</span>
              <span className="capitalize">{getPaymentMethod(order.paymentMethod || 'card')}</span>
            </div>
            <div className="border-t border-[#00f0ff]/20 pt-3 flex justify-between text-white">
              <span>Всього</span>
              <span className="text-[#00f0ff] font-bold">{order.price?.toFixed(2)} ₴</span>
            </div>
          </div>
        </div>
      </div>

      {/* Track Button (if active) */}
      {['pending', 'finding_drone', 'pickup', 'in_transit'].includes(order.status) && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-6">
            <button
            onClick={() => onNavigate('tracking')}
            className="w-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] py-5 rounded-2xl shadow-lg shadow-[#00f0ff]/30 hover:shadow-[#00f0ff]/50 transition-all duration-300"
            >
            Відстежити замовлення
            </button>
        </div>
      )}
    </div>
  );
}
