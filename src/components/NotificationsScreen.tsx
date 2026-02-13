import { ArrowLeft, Bell, Package, CreditCard, Gift, Zap, Check, Trash2, Settings, Info } from 'lucide-react';
import { useState, useEffect } from 'react';

interface NotificationsScreenProps {
  onBack: () => void;
}

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'promotion' | 'delivery' | 'payment';
  isRead: boolean;
  createdAt: string;
}

interface NotificationSetting {
  id: string;
  icon: any;
  title: string;
  description: string;
  enabled: boolean;
  color: string;
}

export function NotificationsScreen({ onBack }: NotificationsScreenProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'list' | 'settings'>('list');

  const [deliveryMethods, setDeliveryMethods] = useState({
    push: true,
    email: true,
    sms: false,
  });

  const [settings, setSettings] = useState<NotificationSetting[]>([
    {
      id: 'orderUpdates',
      icon: Package,
      title: 'Оновлення замовлень',
      description: 'Сповіщення про зміну статусу замовлення',
      enabled: true,
      color: 'text-[#00f0ff] bg-[#00f0ff]/20',
    },
    {
      id: 'payment',
      icon: CreditCard,
      title: 'Підтвердження оплати',
      description: 'Квитанції та підтвердження транзакцій',
      enabled: true,
      color: 'text-green-400 bg-green-400/20',
    },
    {
      id: 'promotions',
      icon: Gift,
      title: 'Акції та пропозиції',
      description: 'Спеціальні пропозиції та знижки',
      enabled: false,
      color: 'text-purple-400 bg-purple-400/20',
    },
    {
      id: 'instant',
      icon: Zap,
      title: 'Миттєві сповіщення',
      description: 'Оновлення локації дрона в реальному часі',
      enabled: true,
      color: 'text-yellow-400 bg-yellow-400/20',
    },
  ]);

  useEffect(() => {
    fetchNotifications();
    fetchUserPreferences();
  }, []);

  const fetchUserPreferences = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: { token: `Bearer ${token}` },
      });
      
      if (!response.ok) throw new Error('Failed to fetch user preferences');

      const user = await response.json();
      
      if (user.notificationPreferences) {
        const prefs = user.notificationPreferences;
        
        setDeliveryMethods({
          push: prefs.push ?? true,
          email: prefs.email ?? true,
          sms: prefs.sms ?? false,
        });

        setSettings(prev => prev.map(s => ({
          ...s,
          enabled: prefs[s.id] ?? s.enabled
        })));
      }
    } catch (err) {
      console.error('Failed to fetch user preferences:', err);
    }
  };

  const updatePreferences = async (newSettings: NotificationSetting[], newDeliveryMethods: typeof deliveryMethods) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const notificationPreferences = {
        push: newDeliveryMethods.push,
        email: newDeliveryMethods.email,
        sms: newDeliveryMethods.sms,
        orderUpdates: newSettings.find(s => s.id === 'orderUpdates')?.enabled,
        payment: newSettings.find(s => s.id === 'payment')?.enabled,
        promotions: newSettings.find(s => s.id === 'promotions')?.enabled,
        instant: newSettings.find(s => s.id === 'instant')?.enabled,
      };

      await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          token: `Bearer ${token}` 
        },
        body: JSON.stringify({ notificationPreferences }),
      });
    } catch (err) {
      console.error('Failed to update preferences:', err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/notifications`, {
        headers: { token: `Bearer ${token}` },
      });
      
      if (!response.ok) throw new Error('Failed to fetch notifications');

      const data = await response.json();
      
      if (Array.isArray(data)) {
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await fetch(`${import.meta.env.VITE_API_URL}/notifications/mark-all-read`, {
        method: 'PUT',
        headers: { token: `Bearer ${token}` },
      });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await fetch(`${import.meta.env.VITE_API_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: { token: `Bearer ${token}` },
      });
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await fetch(`${import.meta.env.VITE_API_URL}/notifications/${id}`, {
        method: 'DELETE',
        headers: { token: `Bearer ${token}` },
      });
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const toggleSetting = (id: string) => {
    const newSettings = settings.map((setting) =>
      setting.id === id ? { ...setting, enabled: !setting.enabled } : setting
    );
    setSettings(newSettings);
    updatePreferences(newSettings, deliveryMethods);
  };

  const toggleDeliveryMethod = (method: keyof typeof deliveryMethods) => {
    const newDeliveryMethods = {
      ...deliveryMethods,
      [method]: !deliveryMethods[method]
    };
    setDeliveryMethods(newDeliveryMethods);
    updatePreferences(settings, newDeliveryMethods);
  };

  const handleTestNotification = async (type: string) => {
    let notificationData = {
      title: '',
      message: '',
      type: 'info'
    };

    switch (type) {
      case 'delivery':
        notificationData = {
          title: 'Замовлення доставлено!',
          message: 'Ваше замовлення #8392 успішно доставлено дроном. Дякуємо, що обрали SkyDrop!',
          type: 'delivery'
        };
        break;
      case 'admin':
        notificationData = {
          title: 'Нове повідомлення від підтримки',
          message: 'Адміністратор відповів на ваше звернення: "Ми перевірили статус вашого платежу, все гаразд."',
          type: 'info'
        };
        break;
      case 'promo':
        notificationData = {
          title: 'Знижка -50% на доставку',
          message: 'Використовуйте промокод SKY50 для отримання знижки на наступне замовлення дроном.',
          type: 'promotion'
        };
        break;
      case 'security':
         // Try to get real user agent for demo
         const ua = navigator.userAgent;
         let device = "Unknown Device";
         if (ua.includes('iPhone')) device = 'iPhone';
         else if (ua.includes('iPad')) device = 'iPad';
         else if (ua.includes('Android')) device = 'Android';
         else if (ua.includes('Macintosh')) device = 'Mac';
         else if (ua.includes('Windows')) device = 'Windows PC';

         notificationData = {
            title: 'Новий вхід в акаунт',
            message: `Помічено новий вхід у ваш акаунт з пристрою ${device} (Test Location).`,
            type: 'warning'
         };
         break;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      await fetch(`${import.meta.env.VITE_API_URL}/notifications`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          token: `Bearer ${token}` 
        },
        body: JSON.stringify(notificationData)
      });
      
      // Refresh notifications if in list view, or just show success alert
      fetchNotifications();
      alert('Сповіщення надіслано! Перейдіть на вкладку списку, щоб перевірити.');
    } catch (err) {
      console.error('Failed to create test notification:', err);
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " р. тому";
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " міс. тому";
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " дн. тому";
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " год. тому";
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " хв. тому";
    
    return "щойно";
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'delivery': return <Package className="w-5 h-5 text-[#00f0ff]" />;
      case 'payment': return <CreditCard className="w-5 h-5 text-green-400" />;
      case 'promotion': return <Gift className="w-5 h-5 text-purple-400" />;
      case 'warning': return <Zap className="w-5 h-5 text-yellow-400" />;
      default: return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'delivery': return 'bg-[#00f0ff]/20';
      case 'payment': return 'bg-green-400/20';
      case 'promotion': return 'bg-purple-400/20';
      case 'warning': return 'bg-yellow-400/20';
      default: return 'bg-blue-400/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center justify-between border-b border-[#00f0ff]/10">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-[#00f0ff]">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h3 className="text-white">Сповіщення</h3>
        </div>
        <div className="flex gap-2">
           <button 
            onClick={() => setActiveTab(activeTab === 'list' ? 'settings' : 'list')}
            className={`p-2 rounded-xl transition-colors ${activeTab === 'settings' ? 'text-[#00f0ff] bg-[#00f0ff]/10' : 'text-gray-400 hover:text-white'}`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {activeTab === 'list' ? (
        <>
          {/* Info Banner */}
          <div className="px-6 py-6">
            <div className="bg-gradient-to-r from-[#141824] to-[#1a1f2e] rounded-2xl p-4 border border-[#00f0ff]/20 flex justify-between items-center">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-[#00f0ff] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-white text-sm mb-1">Будьте в курсі</p>
                  <p className="text-gray-400 text-sm">
                    Слідкуйте за оновленнями ваших замовлень
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications List */}
          <div className="px-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white">Останні сповіщення</h3>
              {notifications.length > 0 && (
                <button 
                  onClick={handleMarkAllRead}
                  className="text-[#00f0ff] text-sm hover:underline flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  Прочитати всі
                </button>
              )}
            </div>
            
            {loading ? (
              <div className="text-center py-8 text-gray-500">Завантаження...</div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-[#141824] p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-400">Немає нових сповіщень</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div 
                    key={notification._id}
                    className={`bg-[#141824] rounded-2xl p-4 border transition-colors relative group ${
                      notification.isRead ? 'border-[#00f0ff]/5 opacity-70' : 'border-[#00f0ff]/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${getBgColor(notification.type)}`}>
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p className={`text-sm mb-1 ${notification.isRead ? 'text-gray-300' : 'text-white font-medium'}`}>
                            {notification.title}
                          </p>
                          <span className="text-gray-500 text-xs whitespace-nowrap ml-2">
                            {getTimeAgo(notification.createdAt)}
                          </span>
                        </div>
                        <p className="text-gray-400 text-xs line-clamp-2">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                    
                    {/* Actions overlay */}
                    <div className="absolute right-2 bottom-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!notification.isRead && (
                        <button 
                          onClick={() => handleMarkAsRead(notification._id)}
                          className="p-1.5 bg-[#00f0ff]/10 rounded-lg text-[#00f0ff] hover:bg-[#00f0ff]/20"
                          title="Позначити як прочитане"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDelete(notification._id)}
                        className="p-1.5 bg-red-400/10 rounded-lg text-red-400 hover:bg-red-400/20"
                        title="Видалити"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Settings Tab */
        <div className="px-6 py-6">
          <h3 className="text-white mb-4">Налаштування сповіщень</h3>
          <div className="space-y-4">
            {settings.map((setting) => {
              const SettingIcon = setting.icon;
              return (
                <div
                  key={setting.id}
                  className="bg-[#141824] rounded-2xl p-5 border border-[#00f0ff]/10"
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${setting.color} flex-shrink-0`}>
                      <SettingIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white mb-1">{setting.title}</p>
                      <p className="text-gray-400 text-sm">{setting.description}</p>
                    </div>
                    <button
                      onClick={() => toggleSetting(setting.id)}
                      className={`relative w-14 h-7 rounded-full transition-colors flex-shrink-0 ${
                        setting.enabled ? 'bg-[#00f0ff]' : 'bg-gray-600'
                      }`}
                    >
                      <div
                        className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
                          setting.enabled ? 'translate-x-8' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <h3 className="text-white mb-4">Способи доставки</h3>
            <div className="bg-[#141824] rounded-2xl border border-[#00f0ff]/10 overflow-hidden">
              <div className="p-5 border-b border-[#00f0ff]/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white mb-1">Push-сповіщення</p>
                    <p className="text-gray-400 text-sm">Отримувати на пристрій</p>
                  </div>
                  <button 
                    onClick={() => toggleDeliveryMethod('push')}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      deliveryMethods.push ? 'bg-[#00f0ff]' : 'bg-gray-600'
                    }`}
                  >
                    <div 
                      className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
                        deliveryMethods.push ? 'translate-x-8' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
              <div className="p-5 border-b border-[#00f0ff]/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white mb-1">Email-сповіщення</p>
                    <p className="text-gray-400 text-sm">Отримувати на пошту</p>
                  </div>
                  <button 
                    onClick={() => toggleDeliveryMethod('email')}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      deliveryMethods.email ? 'bg-[#00f0ff]' : 'bg-gray-600'
                    }`}
                  >
                    <div 
                      className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
                        deliveryMethods.email ? 'translate-x-8' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white mb-1">SMS-сповіщення</p>
                    <p className="text-gray-400 text-sm">Отримувати в SMS</p>
                  </div>
                  <button 
                    onClick={() => toggleDeliveryMethod('sms')}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      deliveryMethods.sms ? 'bg-[#00f0ff]' : 'bg-gray-600'
                    }`}
                  >
                    <div 
                      className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
                        deliveryMethods.sms ? 'translate-x-8' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 mb-8">
            <h3 className="text-white mb-4">Тестування (Demo)</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => handleTestNotification('delivery')}
                className="bg-[#141824] p-4 rounded-xl border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 text-left transition-all"
              >
                <Package className="w-6 h-6 text-[#00f0ff] mb-2" />
                <p className="text-white text-sm font-medium">Доставка</p>
                <p className="text-gray-500 text-xs">Симуляція доставки</p>
              </button>
              
              <button 
                onClick={() => handleTestNotification('admin')}
                className="bg-[#141824] p-4 rounded-xl border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 text-left transition-all"
              >
                <Info className="w-6 h-6 text-blue-400 mb-2" />
                <p className="text-white text-sm font-medium">Підтримка</p>
                <p className="text-gray-500 text-xs">Відповідь адміна</p>
              </button>

              <button 
                onClick={() => handleTestNotification('promo')}
                className="bg-[#141824] p-4 rounded-xl border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 text-left transition-all"
              >
                <Gift className="w-6 h-6 text-purple-400 mb-2" />
                <p className="text-white text-sm font-medium">Акція</p>
                <p className="text-gray-500 text-xs">Промокод</p>
              </button>

               <button 
                onClick={() => handleTestNotification('security')}
                className="bg-[#141824] p-4 rounded-xl border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 text-left transition-all"
              >
                <Zap className="w-6 h-6 text-yellow-400 mb-2" />
                <p className="text-white text-sm font-medium">Безпека</p>
                <p className="text-gray-500 text-xs">Вхід в акаунт</p>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
