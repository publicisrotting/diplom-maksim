import { ArrowLeft, Package, Clock, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';

interface OrderHistoryScreenProps {
  onBack: () => void;
  onNavigate: (screen: string) => void;
  onOrderSelect?: (orderId: string) => void;
}

type OrderStatus = 'delivered' | 'in-progress' | 'cancelled' | 'pending' | 'finding_drone' | 'pickup' | 'in_transit';

interface Order {
  id: string;
  realId: string;
  title: string;
  category: string;
  weight: string;
  price: string;
  date: string;
  status: OrderStatus;
  image: string;
}

export function OrderHistoryScreen({ onBack, onNavigate, onOrderSelect }: OrderHistoryScreenProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({ total: 0, delivered: 0, cancelled: 0 });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries`, {
        headers: {
          token: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) throw new Error('Failed to fetch orders');

      const data = await response.json();

      const mappedOrders = data.map((d: any) => ({
        id: d.trackingNumber,
        realId: d._id || d.id,
        title: getCategoryTitle(d.packageDetails?.category || 'general'),
        category: d.packageDetails?.category || 'General',
        weight: `${d.packageDetails?.weight} кг`,
        price: `${d.price} ₴`,
        date: new Date(d.createdAt).toLocaleDateString('uk-UA', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        status: d.status,
        image: getCategoryImage(d.packageDetails?.category || 'general'),
      }));

      setOrders(mappedOrders);

      // Calculate stats
      const delivered = mappedOrders.filter((o: any) => o.status === 'delivered').length;
      const cancelled = mappedOrders.filter((o: any) => o.status === 'cancelled').length;
      setStats({
        total: mappedOrders.length,
        delivered,
        cancelled
      });

    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  const getCategoryTitle = (category: string) => {
      const titles: Record<string, string> = {
          general: 'Звичайна посилка',
          documents: 'Документи',
          electronics: 'Електроніка',
          clothing: 'Одяг',
          food: 'Їжа',
          fragile: 'Крихке'
      };
      return titles[category] || 'Посилка';
  };

  const getCategoryImage = (category: string) => {
      // Return placeholder images based on category
      const images: Record<string, string> = {
          general: 'https://i.imgur.com/4PJ1r9b.jpeg',
          documents: 'https://i.imgur.com/4PJ1r9b.jpeg',
          electronics: 'https://i.imgur.com/4PJ1r9b.jpeg',
          food: 'https://i.imgur.com/4PJ1r9b.jpeg',
          clothing: 'https://i.imgur.com/4PJ1r9b.jpeg',
      };
      return images[category] || images.general;
  };

  const getStatusInfo = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return {
          icon: CheckCircle,
          color: 'text-green-400',
          bg: 'bg-green-400/20',
          text: 'Доставлено',
        };
      case 'in-progress':
      case 'pending':
      case 'finding_drone':
      case 'pickup':
      case 'in_transit':
        return {
          icon: Clock,
          color: 'text-[#00f0ff]',
          bg: 'bg-[#00f0ff]/20',
          text: 'У процесі',
        };
      case 'cancelled':
        return {
          icon: XCircle,
          color: 'text-red-400',
          bg: 'bg-red-400/20',
          text: 'Скасовано',
        };
      default:
        return {
            icon: Clock,
            color: 'text-gray-400',
            bg: 'bg-gray-400/20',
            text: status,
        };
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Мої замовлення</h3>
      </div>

      {/* Stats Summary */}
      <div className="px-6 py-6">
        <div className="bg-gradient-to-br from-[#141824] to-[#1a1f2e] rounded-2xl p-6 border border-[#00f0ff]/30">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-[#00f0ff] mb-1">{stats.total}</p>
              <p className="text-gray-400 text-xs">Всього</p>
            </div>
            <div className="text-center">
              <p className="text-green-400 mb-1">{stats.delivered}</p>
              <p className="text-gray-400 text-xs">Доставлено</p>
            </div>
            <div className="text-center">
              <p className="text-red-400 mb-1">{stats.cancelled}</p>
              <p className="text-gray-400 text-xs">Скасовано</p>
            </div>
          </div>
        </div>
      </div>

      {/* New Order Button */}
      <div className="px-6 mb-6">
        <button
          onClick={() => onNavigate('create-delivery')}
          className="w-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] py-4 rounded-2xl shadow-lg shadow-[#00f0ff]/30 hover:shadow-[#00f0ff]/50 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
        >
          <Package className="w-5 h-5" />
          Створити нове замовлення
        </button>
      </div>

      {/* Orders List */}
      <div className="px-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white">Останні замовлення</h3>
          <button className="text-[#00f0ff] text-sm">Фільтр</button>
        </div>

        <div className="space-y-4">
          {orders.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                  У вас поки немає замовлень
              </div>
          ) : orders.map((order) => {
            const statusInfo = getStatusInfo(order.status);
            const StatusIcon = statusInfo.icon;
            const isInProgress = ['in-progress', 'pending', 'finding_drone', 'pickup', 'in_transit'].includes(order.status);

            return (
              <div
                key={order.id}
                onClick={() => {
                  if (onOrderSelect) {
                    onOrderSelect(order.realId);
                  } else if (isInProgress) {
                    onNavigate('tracking');
                  }
                }}
                className={`bg-[#141824] rounded-2xl overflow-hidden border border-[#00f0ff]/10 cursor-pointer hover:border-[#00f0ff]/30 transition-colors`}
              >
                <div className="flex gap-4 p-4">
                  {/* Order Image */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#1a1f2e] flex-shrink-0">
                    <img
                      src={order.image}
                      alt={order.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Order Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="text-white truncate">{order.title}</p>
                        <p className="text-gray-400 text-sm">{order.id}</p>
                      </div>
                      {isInProgress && (
                        <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-400 mb-2">
                      <span className="flex items-center gap-1">
                        <Package className="w-4 h-4" />
                        {order.weight}
                      </span>
                      <span>•</span>
                      <span>{order.date}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${statusInfo.bg}`}>
                        <StatusIcon className={`w-3 h-3 ${statusInfo.color}`} />
                        <span className={`text-xs ${statusInfo.color}`}>{statusInfo.text}</span>
                      </div>
                      <p className="text-white">{order.price}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>


    </div>
  );
}
