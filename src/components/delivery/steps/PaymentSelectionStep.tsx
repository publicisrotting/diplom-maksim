import { CreditCard, Plus, ArrowLeft, Loader2 } from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useState, useEffect } from 'react';

interface PaymentSelectionStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function PaymentSelectionStep({ data, onNext, onBack }: PaymentSelectionStepProps) {
  const [selectedPayment, setSelectedPayment] = useState(data.paymentMethod || '');
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Add Card State
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCard, setNewCard] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    holderName: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: {
          token: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) throw new Error('Failed to fetch payment methods');

      const userData = await response.json();
      
      if (userData.paymentMethods && Array.isArray(userData.paymentMethods)) {
        setPaymentMethods(userData.paymentMethods);
        
        // If no payment selected yet, but we have a default one, select it
        if (!selectedPayment) {
            const defaultMethod = userData.paymentMethods.find((pm: any) => pm.isDefault);
            if (defaultMethod) {
                setSelectedPayment(defaultMethod._id);
            }
        }
      }
    } catch (err) {
      console.error('Failed to fetch payment methods:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCard = async () => {
    setError('');
    if (!newCard.cardNumber || !newCard.expiry || !newCard.holderName || !newCard.cvv) {
        setError('Будь ласка, заповніть всі поля');
        return;
    }

    if (newCard.cardNumber.length < 16) {
        setError('Номер картки повинен містити 16 цифр');
        return;
    }

    setIsSubmitting(true);
    try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/payment-methods`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                token: `Bearer ${token}`,
            },
            body: JSON.stringify({
                cardNumber: newCard.cardNumber,
                expiry: newCard.expiry,
                holderName: newCard.holderName,
                isDefault: paymentMethods.length === 0 // Make default if it's the first card
            })
        });

        if (!response.ok) {
            throw new Error('Failed to add card');
        }

        // Refresh list
        await fetchPaymentMethods();
        setIsAddingCard(false);
        setNewCard({ cardNumber: '', expiry: '', cvv: '', holderName: '' });
    } catch (err) {
        console.error(err);
        setError('Не вдалося додати картку. Спробуйте ще раз.');
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    let formattedValue = value;
    
    if (field === 'cardNumber') {
        // Allow only numbers
        formattedValue = value.replace(/\D/g, '').slice(0, 16);
    } else if (field === 'expiry') {
        // Format MM/YY
        formattedValue = value.replace(/\D/g, '').slice(0, 4);
        if (formattedValue.length >= 2) {
            formattedValue = `${formattedValue.slice(0, 2)}/${formattedValue.slice(2)}`;
        }
    } else if (field === 'cvv') {
        formattedValue = value.replace(/\D/g, '').slice(0, 3);
    }

    setNewCard(prev => ({ ...prev, [field]: formattedValue }));
  };

  if (isAddingCard) {
    return (
        <div className="min-h-screen pb-32">
            <div className="px-6 py-6">
        <button onClick={() => setIsAddingCard(false)} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

                <h1 className="text-3xl text-white mb-2">Нова картка</h1>
                <p className="text-gray-400 mb-8">Введіть дані вашої картки</p>

                <div className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Номер картки</label>
                        <input
                            type="text"
                            value={newCard.cardNumber}
                            onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                            placeholder="0000 0000 0000 0000"
                            className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-[#00f0ff] transition-colors"
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="block text-gray-400 text-sm mb-2">Термін дії</label>
                            <input
                                type="text"
                                value={newCard.expiry}
                                onChange={(e) => handleInputChange('expiry', e.target.value)}
                                placeholder="MM/YY"
                                className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-[#00f0ff] transition-colors"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-gray-400 text-sm mb-2">CVV</label>
                            <input
                                type="password"
                                value={newCard.cvv}
                                onChange={(e) => handleInputChange('cvv', e.target.value)}
                                placeholder="123"
                                className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-[#00f0ff] transition-colors"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Власник картки</label>
                        <input
                            type="text"
                            value={newCard.holderName}
                            onChange={(e) => setNewCard(prev => ({ ...prev, holderName: e.target.value }))}
                            placeholder="IMYA PRIZVISCHE"
                            className="w-full bg-[#0a0e1a] border border-[#00f0ff]/20 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-[#00f0ff] transition-colors uppercase"
                        />
                    </div>

                    {error && <p className="text-red-400 text-sm">{error}</p>}

                    <Button 
                        fullWidth 
                        size="md" 
                        onClick={handleAddCard}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <span className="flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Додавання...
                            </span>
                        ) : 'Зберегти картку'}
                    </Button>

                    <Button 
                        fullWidth 
                        variant="ghost"
                        size="md" 
                        onClick={() => setIsAddingCard(false)}
                        className="mt-2"
                    >
                        Скасувати
                    </Button>
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl text-white mb-2">Спосіб оплати</h1>
        <p className="text-gray-400 mb-8">Виберіть спосіб оплати</p>

        <div className="space-y-4">
          {loading ? (
             <p className="text-gray-400">Завантаження...</p>
          ) : paymentMethods.length > 0 ? (
            paymentMethods.map((method) => {
                const isSelected = selectedPayment === method._id;
                // Simple gradient logic based on card type
                const gradient = method.type.toLowerCase().includes('visa') 
                    ? 'from-blue-600 to-blue-800' 
                    : method.type.toLowerCase().includes('mastercard')
                        ? 'from-orange-600 to-red-700'
                        : 'from-gray-600 to-gray-800';

                return (
                <Card
                    key={method._id}
                    variant={isSelected ? 'gradient' : 'default'}
                    padding="none"
                    onClick={() => setSelectedPayment(method._id)}
                    hoverable
                    className={`overflow-hidden ${isSelected ? 'border-[#00f0ff]' : ''}`}
                >
                    <div className={`bg-gradient-to-br ${gradient} p-6 relative`}>
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                    </div>
                    <div className="relative flex justify-between items-start">
                        <CreditCard className="w-8 h-8 text-white/80" />
                        <p className="text-white text-sm">{method.type.toUpperCase()}</p>
                    </div>
                    <p className="text-white text-xl mt-6">•••• •••• •••• {method.last4}</p>
                    <div className="flex justify-between items-end mt-2">
                        <p className="text-white/60 text-sm">Expires {method.expiry}</p>
                        <p className="text-white/60 text-sm">{method.holderName}</p>
                    </div>
                    </div>
                    {isSelected && (
                    <div className="p-3 bg-[#00f0ff]/10 text-center">
                        <p className="text-[#00f0ff] text-sm">Вибрано</p>
                    </div>
                    )}
                </Card>
                );
            })
          ) : (
            <p className="text-gray-400">Немає збережених карт. Додайте нову карту.</p>
          )}

          <Card 
            variant="outlined" 
            padding="md" 
            hoverable 
            onClick={() => setIsAddingCard(true)}
            className="cursor-pointer"
          >
            <div className="flex items-center gap-4 text-[#00f0ff]">
              <Plus className="w-5 h-5" />
              <p>Додати нову картку</p>
            </div>
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-4">
        <Button
          fullWidth
          size="md"
          onClick={() => onNext({ paymentMethod: selectedPayment })}
          disabled={!selectedPayment}
        >
          Продовжити
        </Button>
      </div>
    </div>
  );
}