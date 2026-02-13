import { ArrowLeft, CreditCard, Plus, Trash2, Star, X, Lock } from 'lucide-react';
import { useState, useEffect } from 'react';

interface PaymentMethodsScreenProps {
  onBack: () => void;
}

interface PaymentMethod {
  _id: string;
  type: 'visa' | 'mastercard' | 'amex';
  last4: string;
  expiry: string;
  holderName: string;
  isDefault: boolean;
}

export function PaymentMethodsScreen({ onBack }: PaymentMethodsScreenProps) {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    holderName: '',
    isDefault: false
  });

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

  const fetchPaymentMethods = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: { token: `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error('Failed to fetch payment methods');

      const data = await response.json();
      if (data.paymentMethods) {
        setPaymentMethods(data.paymentMethods);
      }
    } catch (err) {
      console.error('Failed to fetch payment methods:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const handleFormatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) return;

    try {
      const cleanCardNumber = formData.cardNumber.replace(/\s/g, '');
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/payment-methods`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          cardNumber: cleanCardNumber
        })
      });

      if (response.ok) {
        const updatedMethods = await response.json();
        setPaymentMethods(updatedMethods);
        closeModal();
      }
    } catch (err) {
      console.error('Failed to add card:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цю картку?')) return;
    
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/payment-methods/${id}`, {
        method: 'DELETE',
        headers: { token: `Bearer ${token}` }
      });

      if (response.ok) {
        const updatedMethods = await response.json();
        setPaymentMethods(updatedMethods);
      }
    } catch (err) {
      console.error('Failed to delete card:', err);
    }
  };

  const handleSetDefault = async (id: string) => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/payment-methods/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`
        },
        body: JSON.stringify({ isDefault: true })
      });

      if (response.ok) {
        const updatedMethods = await response.json();
        setPaymentMethods(updatedMethods);
      }
    } catch (err) {
      console.error('Failed to set default card:', err);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({
      cardNumber: '',
      expiry: '',
      cvv: '',
      holderName: '',
      isDefault: false
    });
  };

  const getCardGradient = (type: string) => {
    switch (type) {
      case 'visa':
        return 'from-blue-600 to-blue-800';
      case 'mastercard':
        return 'from-orange-600 to-red-700';
      case 'amex':
        return 'from-teal-600 to-teal-800';
      default:
        return 'from-gray-600 to-gray-800';
    }
  };

  const getCardLogo = (type: string) => {
    return type.toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Способи оплати</h3>
      </div>

      {/* Info Banner */}
      <div className="px-6 py-6">
        <div className="bg-gradient-to-r from-[#141824] to-[#1a1f2e] rounded-2xl p-4 border border-[#00f0ff]/20">
          <p className="text-gray-300 text-sm flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#00f0ff]" />
            Всі дані зашифровані та надійно захищені
          </p>
        </div>
      </div>

      {/* Payment Methods List */}
      <div className="px-6">
        <h3 className="text-white mb-4">Збережені картки</h3>
        {loading ? (
          <div className="text-gray-400 text-center py-8">Завантаження...</div>
        ) : paymentMethods.length === 0 ? (
          <div className="text-gray-400 text-center py-8">
            У вас ще немає збережених карток
          </div>
        ) : (
          <div className="space-y-6">
            {paymentMethods.map((method) => {
              const gradient = getCardGradient(method.type);
              const logo = getCardLogo(method.type);

              return (
                <div key={method._id} className="space-y-3">
                  {/* Card Visual */}
                  <div className={`relative bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-xl overflow-hidden`}>
                    {/* Card Pattern */}
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
                    </div>

                    {/* Card Content */}
                    <div className="relative">
                      <div className="flex items-start justify-between mb-8">
                        <CreditCard className="w-8 h-8 text-white/80" />
                        <div className="text-white text-sm font-bold">{logo}</div>
                      </div>

                      <div className="mb-6">
                        <p className="text-white text-xl tracking-wider font-mono">
                          •••• •••• •••• {method.last4}
                        </p>
                      </div>

                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-white/60 text-[10px] mb-1 uppercase tracking-wider">Власник</p>
                          <p className="text-white text-sm font-medium">{method.holderName}</p>
                        </div>
                        <div>
                          <p className="text-white/60 text-[10px] mb-1 uppercase tracking-wider">Термін</p>
                          <p className="text-white text-sm font-medium">{method.expiry}</p>
                        </div>
                      </div>
                    </div>

                    {/* Default Badge */}
                    {method.isDefault && (
                      <div className="absolute top-4 right-4 flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                        <Star className="w-3 h-3 text-white fill-white" />
                        <span className="text-white text-xs font-medium">Основна</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {!method.isDefault && (
                      <button 
                        onClick={() => handleSetDefault(method._id)}
                        className="flex-1 bg-[#141824] text-[#00f0ff] py-3 rounded-xl border border-[#00f0ff]/20 hover:bg-[#00f0ff]/10 transition-colors text-sm"
                      >
                        Зробити основною
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete(method._id)}
                      className="bg-[#141824] text-red-400 px-6 py-3 rounded-xl border border-red-400/20 hover:bg-red-400/10 transition-colors flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Видалити
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add New Card Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-6">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full max-w-md mx-auto bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] py-5 rounded-2xl shadow-lg shadow-[#00f0ff]/30 hover:shadow-[#00f0ff]/50 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Додати нову картку
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#141824] w-full max-w-md rounded-2xl border border-[#00f0ff]/20 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white text-lg font-semibold">
                Нова картка
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Номер картки</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={19}
                    value={formData.cardNumber}
                    onChange={(e) => setFormData({...formData, cardNumber: handleFormatCardNumber(e.target.value)})}
                    className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl px-4 py-3 pl-12 text-white focus:outline-none focus:border-[#00f0ff]"
                    placeholder="0000 0000 0000 0000"
                  />
                  <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Термін дії</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={formData.expiry}
                    onChange={(e) => setFormData({...formData, expiry: handleFormatExpiry(e.target.value)})}
                    className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00f0ff]"
                    placeholder="MM/YY"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">CVV</label>
                  <input
                    type="password"
                    required
                    maxLength={3}
                    value={formData.cvv}
                    onChange={(e) => setFormData({...formData, cvv: e.target.value.replace(/\D/g, '')})}
                    className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00f0ff]"
                    placeholder="123"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Власник картки</label>
                <input
                  type="text"
                  required
                  value={formData.holderName}
                  onChange={(e) => setFormData({...formData, holderName: e.target.value.toUpperCase()})}
                  className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00f0ff]"
                  placeholder="JOHN DOE"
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
                Зберегти картку
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
