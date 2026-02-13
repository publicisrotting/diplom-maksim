import { MapPin, Search, ArrowLeft, User, Phone, Home, Briefcase } from 'lucide-react';
import { Input } from '../../ui/Input';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useState, useEffect } from 'react';
import { GoogleMapSelector } from '../../ui/GoogleMapSelector';

interface RecipientAddressStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function RecipientAddressStep({ data, onNext, onBack }: RecipientAddressStepProps) {
  const [recipientAddress, setRecipientAddress] = useState<{ address: string; lat?: number; lng?: number } | null>(
    data.recipientAddress || null
  );
  const [name, setName] = useState(data.recipientInfo?.name || '');
  const [phone, setPhone] = useState(data.recipientInfo?.phone || '');
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    fetchUserAddresses();
  }, []);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Allow digits, spaces, +, -, (, )
    if (!/^[0-9+\-\s()]*$/.test(value)) {
        return; 
    }

    // Limit length (e.g. 19 chars)
    if (value.length > 19) {
        return;
    }

    setPhone(value);
    
    // Validate
    if (value) {
        const digits = value.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 15) {
            setPhoneError('Номер телефону має містити від 10 до 15 цифр');
        } else {
            setPhoneError('');
        }
    } else {
        setPhoneError('');
    }
  };

  const fetchUserAddresses = async () => {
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
      
      if (!response.ok) throw new Error('Failed to fetch user addresses');

      const userData = await response.json();
      
      if (userData.addresses && Array.isArray(userData.addresses)) {
        const mappedAddresses = userData.addresses.map((addr: any) => ({
          id: addr._id,
          label: addr.label,
          address: addr.address,
          icon: addr.label.toLowerCase().includes('дім') || addr.label.toLowerCase().includes('home') ? Home : 
                addr.label.toLowerCase().includes('робота') || addr.label.toLowerCase().includes('work') ? Briefcase : MapPin,
          lat: addr.lat,
          lng: addr.lng
        }));
        setSavedAddresses(mappedAddresses);
      }
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    onNext({
      recipientAddress,
      recipientInfo: { name, phone }
    });
  };

  const handleAddressSelect = (loc: { address: string; lat: number; lng: number }) => {
    setRecipientAddress(loc);
  };

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl text-white mb-2">Одержувач</h1>
        <p className="text-gray-400 mb-8">Кому та куди доставити?</p>

        <div className="space-y-6">
          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-white text-sm font-medium">Контактні дані</h3>
            <Input
              placeholder="Ім'я одержувача"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User className="w-5 h-5" />}
            />
            <Input
              placeholder="Телефон"
              value={phone}
              onChange={handlePhoneChange}
              icon={<Phone className="w-5 h-5" />}
              error={phoneError}
              type="tel"
            />
          </div>

          {/* Address */}
          <div className="space-y-4">
            <h3 className="text-white text-sm font-medium">Адреса доставки</h3>
            <GoogleMapSelector 
                onSelect={handleAddressSelect}
                initialAddress={recipientAddress?.address}
                placeholder="Введіть адресу або виберіть на карті..."
            />
          </div>

          <div>
            <p className="text-gray-400 text-sm mb-3">Збережені адреси</p>
            <div className="space-y-2">
              {loading ? (
                <p className="text-gray-500 text-sm">Завантаження...</p>
              ) : savedAddresses.length > 0 ? (
                savedAddresses.map((addr) => {
                  const AddrIcon = addr.icon;
                  return (
                    <Card
                      key={addr.id}
                      variant="default"
                      padding="sm"
                      hoverable
                      onClick={() => setRecipientAddress({ address: addr.address, lat: addr.lat, lng: addr.lng })}
                    >
                      <div className="flex items-center gap-3">
                        <AddrIcon className="w-4 h-4 text-[#00f0ff]" />
                        <div>
                           <p className="text-white text-sm font-medium">{addr.label}</p>
                           <p className="text-gray-400 text-xs">{addr.address}</p>
                        </div>
                      </div>
                    </Card>
                  );
                })
              ) : (
                <p className="text-gray-500 text-sm">Немає збережених адрес</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-3">
        <Button
          fullWidth
          size="sm"
          onClick={handleNext}
          disabled={!recipientAddress || !name || !phone || !!phoneError}
        >
          Продовжити
        </Button>
      </div>
    </div>
  );
}