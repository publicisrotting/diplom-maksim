import { ArrowLeft, MapPin, Plus, Edit, Trash2, Home as HomeIcon, Briefcase, Star, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface AddressManagementScreenProps {
  onBack: () => void;
}

interface Address {
  _id: string;
  label: string;
  type?: 'home' | 'work' | 'other'; // Optional now as we use label string primarily
  address: string;
  details: string;
  isDefault: boolean;
}

export function AddressManagementScreen({ onBack }: AddressManagementScreenProps) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    label: '',
    address: '',
    details: '',
    isDefault: false
  });

  useEffect(() => {
    fetchAddresses();
  }, []);

  const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

  const fetchAddresses = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: { token: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.addresses) {
        setAddresses(data.addresses);
      }
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) return;

    try {
      let url = `${import.meta.env.VITE_API_URL}/users/me/addresses`;
      let method = 'POST';
      
      if (editingAddress) {
        url += `/${editingAddress._id}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const updatedAddresses = await response.json();
        setAddresses(updatedAddresses);
        closeModal();
      }
    } catch (err) {
      console.error('Failed to save address:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цю адресу?')) return;
    
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/addresses/${id}`, {
        method: 'DELETE',
        headers: { token: `Bearer ${token}` }
      });

      if (response.ok) {
        const updatedAddresses = await response.json();
        setAddresses(updatedAddresses);
      }
    } catch (err) {
      console.error('Failed to delete address:', err);
    }
  };

  const handleSetDefault = async (id: string) => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/addresses/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`
        },
        body: JSON.stringify({ isDefault: true })
      });

      if (response.ok) {
        const updatedAddresses = await response.json();
        setAddresses(updatedAddresses);
      }
    } catch (err) {
      console.error('Failed to set default address:', err);
    }
  };

  const openModal = (address?: Address) => {
    if (address) {
      setEditingAddress(address);
      setFormData({
        label: address.label,
        address: address.address,
        details: address.details,
        isDefault: address.isDefault
      });
    } else {
      setEditingAddress(null);
      setFormData({
        label: '',
        address: '',
        details: '',
        isDefault: addresses.length === 0 // First address is default by default
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAddress(null);
    setFormData({ label: '', address: '', details: '', isDefault: false });
  };

  const getAddressIcon = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes('дім') || l.includes('home')) return HomeIcon;
    if (l.includes('робота') || l.includes('work')) return Briefcase;
    return MapPin;
  };

  const getAddressColor = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes('дім') || l.includes('home')) return 'text-[#00f0ff] bg-[#00f0ff]/20';
    if (l.includes('робота') || l.includes('work')) return 'text-purple-400 bg-purple-400/20';
    return 'text-green-400 bg-green-400/20';
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Адреси доставки</h3>
      </div>

      {/* Info Banner */}
      <div className="px-6 py-6">
        <div className="bg-gradient-to-r from-[#141824] to-[#1a1f2e] rounded-2xl p-4 border border-[#00f0ff]/20">
          <p className="text-gray-300 text-sm">
            <span className="text-[#00f0ff]">✓</span> Керуйте своїми адресами для швидшого оформлення замовлень
          </p>
        </div>
      </div>

      {/* Addresses List */}
      <div className="px-6">
        <h3 className="text-white mb-4">Збережені адреси</h3>
        {loading ? (
          <div className="text-gray-400 text-center py-8">Завантаження...</div>
        ) : addresses.length === 0 ? (
          <div className="text-gray-400 text-center py-8">
            У вас ще немає збережених адрес
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((address) => {
              const AddressIcon = getAddressIcon(address.label);
              const colorClass = getAddressColor(address.label);

              return (
                <div
                  key={address._id}
                  className="bg-[#141824] rounded-2xl p-5 border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-colors"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`p-3 rounded-xl ${colorClass}`}>
                      <AddressIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-white">{address.label}</p>
                        {address.isDefault && (
                          <div className="flex items-center gap-1 bg-[#00f0ff]/20 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 text-[#00f0ff] fill-[#00f0ff]" />
                            <span className="text-[#00f0ff] text-xs">Основна</span>
                          </div>
                        )}
                      </div>
                      <p className="text-gray-300 text-sm">{address.address}</p>
                      <p className="text-gray-400 text-sm">{address.details}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {!address.isDefault && (
                      <button 
                        onClick={() => handleSetDefault(address._id)}
                        className="flex-1 bg-[#1a1f2e] text-[#00f0ff] py-2 rounded-xl border border-[#00f0ff]/20 hover:bg-[#00f0ff]/10 transition-colors text-sm"
                      >
                        Зробити основною
                      </button>
                    )}
                    <button 
                      onClick={() => openModal(address)}
                      className="flex-1 bg-[#1a1f2e] text-gray-300 py-2 rounded-xl border border-gray-600/20 hover:bg-gray-600/10 transition-colors text-sm flex items-center justify-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Змінити
                    </button>
                    <button 
                      onClick={() => handleDelete(address._id)}
                      className="bg-[#1a1f2e] text-red-400 px-4 py-2 rounded-xl border border-red-400/20 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add New Address Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-6">
        <button 
          onClick={() => openModal()}
          className="w-full max-w-md mx-auto bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] py-5 rounded-2xl shadow-lg shadow-[#00f0ff]/30 hover:shadow-[#00f0ff]/50 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Додати нову адресу
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#141824] w-full max-w-md rounded-2xl border border-[#00f0ff]/20 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white text-lg font-semibold">
                {editingAddress ? 'Змінити адресу' : 'Нова адреса'}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Назва (напр. Дім, Робота)</label>
                <input
                  type="text"
                  required
                  value={formData.label}
                  onChange={(e) => setFormData({...formData, label: e.target.value})}
                  className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00f0ff]"
                  placeholder="Введіть назву"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Адреса</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00f0ff]"
                  placeholder="Вулиця, номер будинку"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Деталі (опціонально)</label>
                <input
                  type="text"
                  value={formData.details}
                  onChange={(e) => setFormData({...formData, details: e.target.value})}
                  className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00f0ff]"
                  placeholder="Під'їзд, поверх, код домофону"
                />
              </div>

              <div className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
                  className="w-5 h-5 rounded border-[#00f0ff]/30 bg-[#0a0e1a] text-[#00f0ff] focus:ring-[#00f0ff]"
                />
                <label htmlFor="isDefault" className="text-white">Встановити як основну</label>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-[#00f0ff]/20 transition-all"
              >
                {editingAddress ? 'Зберегти зміни' : 'Додати адресу'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
