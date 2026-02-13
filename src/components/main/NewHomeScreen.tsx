import { Search, Scan, Package, MapPin, Clock, ChevronRight, Zap, Plus, Plane, User } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

interface NewHomeScreenProps {
  onNavigate: (screen: string) => void;
}

export function NewHomeScreen({ onNavigate }: NewHomeScreenProps) {
  const [user, setUser] = useState<any>(() => {
    try {
      const cached = localStorage.getItem('user_profile');
      return cached ? JSON.parse(cached) : null;
    } catch (e) {
      return null;
    }
  });
  const [recentItems, setRecentItems] = useState<any[]>([]);
  const [activeDelivery, setActiveDelivery] = useState<any>(null);

  useEffect(() => {
    fetchUserProfile();
    fetchDeliveries();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: {
          token: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
         setUser(null);
         return;
      }

      const data = await response.json();
      localStorage.setItem('user_profile', JSON.stringify(data));
      setUser(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDeliveries = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries`, {
        headers: {
          token: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        setRecentItems([]);
        setActiveDelivery(null);
        return;
      }

      const data = await response.json();
      
      // Process recent items (categories)
      const categoryCounts: Record<string, number> = {};
      data.forEach((d: any) => {
          const cat = d.packageDetails?.category || 'general';
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      });

      const categoryTranslations: Record<string, {name: string, icon: string}> = {
          general: { name: 'Звичайна', icon: '📦' },
          documents: { name: 'Документи', icon: '📄' },
          electronics: { name: 'Електроніка', icon: '📱' },
          clothing: { name: 'Одяг', icon: '👕' },
          food: { name: 'Їжа', icon: '🍔' },
          fragile: { name: 'Крихке', icon: '🏺' }
      };

      const mappedRecent = Object.entries(categoryCounts)
        .map(([cat, count]) => ({
            name: categoryTranslations[cat]?.name || cat,
            icon: categoryTranslations[cat]?.icon || '📦',
            deliveries: count
        }))
        .sort((a, b) => b.deliveries - a.deliveries)
        .slice(0, 4);
      
      setRecentItems(mappedRecent);

      // Process active delivery
      const active = data.find((d: any) => 
        ['pending', 'finding_drone', 'pickup', 'in_transit'].includes(d.status)
      );
      setActiveDelivery(active);

    } catch (err) {}
  };

  const quickActions = [
    { icon: Plus, label: 'Надіслати посилку', screen: 'create-delivery', color: 'from-[#00f0ff] to-[#0080ff]' },
    { icon: MapPin, label: 'Відстежити дрон', screen: 'tracking', color: 'from-purple-500 to-pink-500' },
    { icon: Scan, label: 'Сканувати QR', screen: 'qr-scanner', color: 'from-green-500 to-emerald-500' },
  ];

  const recommendedServices = [
    {
      title: 'Експрес-доставка',
      description: 'Доставка за 10 хвилин',
      price: '₴350',
      icon: Zap,
      color: 'text-yellow-400',
    },
    {
      title: 'Стандартна доставка',
      description: 'Доставка за 15 хвилин',
      price: '₴250',
      icon: Plane,
      color: 'text-[#00f0ff]',
    },
    {
      title: 'Запланована доставка',
      description: 'Виберіть свій час',
      price: '₴300',
      icon: Clock,
      color: 'text-purple-400',
    },
  ];

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Очікує';
      case 'finding_drone': return 'Пошук дрона';
      case 'pickup': return 'Отримання';
      case 'in_transit': return 'У польоті';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
      case 'finding_drone': return 'text-yellow-400';
      case 'pickup': return 'text-blue-400';
      case 'in_transit': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-white mb-1">
              Вітаємо, {user?.fullName || 'Гість'} 👋
            </h2>
            <p className="text-gray-400 text-sm">Готові надіслати посилку?</p>
          </div>
          <button 
            onClick={() => onNavigate('profile')}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#0080ff] flex items-center justify-center overflow-hidden border-2 border-[#00f0ff]/30"
          >
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Відстежити посилку, знайти адресу..."
            className="w-full bg-[#141824] text-white pl-12 pr-4 py-4 rounded-2xl border border-[#00f0ff]/20 focus:border-[#00f0ff] focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Active Delivery Card */}
      {activeDelivery && (
      <div className="px-6 mb-8">
        <Card variant="gradient" padding="lg" className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#00f0ff]/10 rounded-full blur-3xl" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#00f0ff]/20 p-3 rounded-xl">
                  <Plane className="w-6 h-6 text-[#00f0ff]" />
                </div>
                <div>
                  <p className="text-white mb-1">Активна доставка</p>
                  <p className="text-gray-400 text-sm">#{activeDelivery.trackingNumber}</p>
                </div>
              </div>
              <div className={`bg-${getStatusColor(activeDelivery.status).split('-')[1]}-500/20 px-3 py-1 rounded-full`}>
                <p className={`${getStatusColor(activeDelivery.status)} text-sm`}>{getStatusText(activeDelivery.status)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-gray-400" />
              <p className="text-gray-300 text-sm flex-1 truncate">{activeDelivery.recipientAddress.address}</p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#00f0ff]" />
                <p className="text-[#00f0ff]">Прибуття: {activeDelivery.estimatedDuration || '15 хв'}</p>
              </div>
              <button
                onClick={() => onNavigate('tracking')}
                className="text-[#00f0ff] text-sm flex items-center gap-1 hover:gap-2 transition-all"
              >
                Відстежити
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff]"
                initial={{ width: '0%' }}
                animate={{ width: '45%' }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
        </Card>
      </div>
      )}

      {/* Quick Actions */}
      <div className="px-6 mb-8">
        <h3 className="text-white mb-4">Швидкі дії</h3>
        <div className="grid grid-cols-3 gap-3">
          {quickActions.map((action, index) => (
            <motion.button
              key={index}
              onClick={() => onNavigate(action.screen)}
              whileTap={{ scale: 0.95 }}
              className="bg-[#141824] rounded-2xl p-4 border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-colors"
            >
              <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-white text-sm text-center">{action.label}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recommended Services */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white">Рекомендовані послуги</h3>
          <button className="text-[#00f0ff] text-sm">Всі</button>
        </div>
        <div className="space-y-3">
          {recommendedServices.map((service, index) => (
            <Card
              key={index}
              variant="default"
              padding="md"
              hoverable
              onClick={() => onNavigate('create-delivery')}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`${service.color} bg-opacity-20 p-3 rounded-xl`}>
                    <service.icon className={`w-5 h-5 ${service.color}`} />
                  </div>
                  <div>
                    <p className="text-white mb-1">{service.title}</p>
                    <p className="text-gray-400 text-sm">{service.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[#00f0ff]">{service.price}</p>
                  <ChevronRight className="w-5 h-5 text-gray-400 ml-auto mt-1" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Items */}
      {recentItems.length > 0 && (
      <div className="px-6">
        <h3 className="text-white mb-4">Нещодавно відправлені</h3>
        <div className="grid grid-cols-4 gap-3">
          {recentItems.map((item, index) => (
            <button
              key={index}
              className="bg-[#141824] rounded-2xl p-4 border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-colors"
            >
              <div className="text-3xl mb-2">{item.icon}</div>
              <p className="text-white text-xs mb-1">{item.name}</p>
              <p className="text-gray-400 text-xs">{item.deliveries}x</p>
            </button>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}
