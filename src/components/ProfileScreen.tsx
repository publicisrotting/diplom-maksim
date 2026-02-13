import { ArrowLeft, User, MapPin, CreditCard, Bell, Shield, HelpCircle, LogOut, ChevronRight, Edit2, X, Check, Camera } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { AdminPanelScreen } from './main/AdminPanelScreen';

interface ProfileScreenProps {
  onBack: () => void;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
}

export function ProfileScreen({ onBack, onNavigate, onLogout }: ProfileScreenProps) {
  const [user, setUser] = useState<any>(() => {
    try {
      const cached = localStorage.getItem('user_profile');
      return cached ? JSON.parse(cached) : null;
    } catch (e) {
      return null;
    }
  });
  const [loading, setLoading] = useState(!user);
  const [editing, setEditing] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    profilePicture: '',
  });

  useEffect(() => {
    fetchUserProfile();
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
      setUser(data);
      localStorage.setItem('user_profile', JSON.stringify(data));
      setFormData({
        fullName: data.fullName,
        email: data.email,
        profilePicture: data.profilePicture || '',
      });
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profilePicture: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const updateData: any = {
        fullName: formData.fullName,
        email: formData.email,
        profilePicture: formData.profilePicture,
      };

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        setEditing(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getPlural = (number: number, one: string, two: string, five: string) => {
    let n = Math.abs(number);
    n %= 100;
    if (n >= 5 && n <= 20) {
      return five;
    }
    n %= 10;
    if (n === 1) {
      return one;
    }
    if (n >= 2 && n <= 4) {
      return two;
    }
    return five;
  };

  const menuItems = [
    {
      icon: User,
      label: 'Особиста інформація',
      sublabel: 'Оновіть свої дані',
      color: 'text-[#00f0ff]',
      action: () => setEditing(true),
    },
    {
      icon: MapPin,
      label: 'Адреси доставки',
      sublabel: user?.addresses?.length 
        ? `${user.addresses.length} збережен${getPlural(user.addresses.length, 'а', 'і', 'их')} адрес${getPlural(user.addresses.length, 'а', 'и', '')}`
        : 'Немає збережених адрес',
      color: 'text-purple-400',
      screen: 'addresses',
    },
    {
      icon: CreditCard,
      label: 'Способи оплати',
      sublabel: user?.paymentMethods?.length
        ? `${user.paymentMethods.length} додан${getPlural(user.paymentMethods.length, 'а', 'і', 'их')} карт${getPlural(user.paymentMethods.length, 'ка', 'ки', 'ок')}`
        : 'Немає доданих карток',
      color: 'text-green-400',
      screen: 'payments',
    },
    {
      icon: Bell,
      label: 'Сповіщення',
      sublabel: 'Налаштування сповіщень',
      color: 'text-yellow-400',
      screen: 'notifications',
    },
    {
      icon: Shield,
      label: 'Конфіденційність та безпека',
      sublabel: 'Керуйте своїми даними',
      color: 'text-red-400',
      screen: 'security',
    },
    {
      icon: HelpCircle,
      label: 'Допомога та підтримка',
      sublabel: 'Отримати допомогу',
      color: 'text-blue-400',
      screen: 'help',
    },
  ];

  if (showAdminPanel) {
    return <AdminPanelScreen onBack={() => setShowAdminPanel(false)} />;
  }

  if (loading && !user) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#00f0ff]/30 border-t-[#00f0ff] rounded-full animate-spin" />
      </div>
    );
  }

  if (editing) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] pb-24">
        <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
          <button onClick={() => setEditing(false)} className="text-[#00f0ff]">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h3 className="text-white">Редагувати профіль</h3>
        </div>

        <div className="px-6 py-8 space-y-6">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-[#00f0ff] to-[#0080ff] rounded-full flex items-center justify-center overflow-hidden">
                {formData.profilePicture ? (
                  <img src={formData.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-white" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-[#141824] p-2 rounded-full border border-[#00f0ff]/30 text-[#00f0ff] cursor-pointer hover:bg-[#00f0ff]/10 transition-colors">
                <Camera className="w-4 h-4" />
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>
          </div>

          <Input
            label="Повне ім'я"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            placeholder="Ваше ім'я"
          />

          <Input
            label="Електронна пошта"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="email@example.com"
          />

          <div className="pt-4">
            <Button fullWidth onClick={handleUpdateProfile}>
              Зберегти зміни
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Профіль та налаштування</h3>
      </div>

      {/* Profile Header */}
      <div className="px-6 py-8">
        <div className="bg-gradient-to-br from-[#141824] to-[#1a1f2e] rounded-3xl p-6 border border-[#00f0ff]/30">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-[#00f0ff] blur-xl opacity-30" />
              <div className="relative w-20 h-20 bg-gradient-to-br from-[#00f0ff] to-[#0080ff] rounded-full flex items-center justify-center overflow-hidden">
                {user?.profilePicture ? (
                  <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-white" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-white mb-1">{user?.fullName || 'Гість'}</h2>
              <p className="text-gray-400 text-sm mb-2">{user?.email || 'Увійдіть в акаунт'}</p>
              {user?.role && (
                <span className={`text-xs px-2 py-1 rounded-lg border ${
                  user.role === 'admin' 
                    ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                    : user.role === 'owner' 
                      ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' 
                      : 'bg-[#00f0ff]/10 border-[#00f0ff]/20 text-[#00f0ff]'
                }`}>
                  {user.role === 'admin' ? 'Адміністратор' : user.role === 'owner' ? 'Власник' : 'Користувач'}
                </span>
              )}
            </div>
            <button 
              onClick={() => setEditing(true)}
              className="p-2 bg-[#00f0ff]/10 rounded-xl text-[#00f0ff]"
            >
              <Edit2 className="w-5 h-5" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#0a0e1a]/50 rounded-xl p-3 text-center">
              <p className="text-[#00f0ff] mb-1">{user?.ordersCount || 0}</p>
              <p className="text-gray-400 text-xs">Замовлення</p>
            </div>
            <div className="bg-[#0a0e1a]/50 rounded-xl p-3 text-center">
              <p className="text-[#00f0ff] mb-1">₴{user?.totalSpent || 0}</p>
              <p className="text-gray-400 text-xs">Витрачено</p>
            </div>
            <div className="bg-[#0a0e1a]/50 rounded-xl p-3 text-center">
              <p className="text-[#00f0ff] mb-1">{user?.rating !== undefined ? user.rating : 0}</p>
              <p className="text-gray-400 text-xs">Рейтинг</p>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-6">
        <div className="space-y-3">
          {(user?.role === 'admin' || user?.role === 'owner') && (
            <div
              className="bg-[#141824] rounded-2xl p-5 border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-colors cursor-pointer"
              onClick={() => setShowAdminPanel(true)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-purple-400 bg-purple-400/20 p-3 rounded-xl">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-white">Адмін панель</p>
                    <p className="text-gray-400 text-sm">Керування користувачами</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          )}

          {menuItems.map((item, index) => (
            <div
              key={index}
              className="bg-[#141824] rounded-2xl p-5 border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-colors cursor-pointer"
              onClick={() => {
                if (item.action) item.action();
                else if (item.screen) onNavigate(item.screen);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`${item.color} bg-opacity-20 p-3 rounded-xl`}>
                    <item.icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <div>
                    <p className="text-white">{item.label}</p>
                    <p className="text-gray-400 text-sm">{item.sublabel}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Logout Button */}
      <div className="px-6 mt-8">
        <button 
          onClick={() => {
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            onLogout();
          }}
          className="w-full bg-[#141824] text-red-400 py-5 rounded-2xl border border-red-400/30 hover:bg-red-400/10 transition-colors flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          Вийти
        </button>
      </div>

      {/* Version Info */}
      <div className="px-6 mt-6 text-center">
        <p className="text-gray-500 text-sm">SkyDrop v3.0.0</p>
      </div>
    </div>
  );
}
