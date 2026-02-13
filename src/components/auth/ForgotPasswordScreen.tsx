import { Mail, ArrowLeft, Key, Lock } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';
import { useState } from 'react';

interface ForgotPasswordScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function ForgotPasswordScreen({ onBack, onSuccess }: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendLink = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Щось пішло не так');
      
      setStep('otp');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    // Check for English characters only
    const isEnglishOnly = /^[\x20-\x7E]*$/.test(newPassword);
    if (!isEnglishOnly) {
      setError('Пароль має містити тільки англійські літери, цифри та символи');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Щось пішло не так');
      
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'otp') {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl text-white mb-3">Введіть код</h2>
            <p className="text-gray-400">
              Ми надіслали код відновлення на {email} (перевірте консоль сервера)
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-500 text-sm mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <Input
              label="Код з пошти"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              icon={<Key className="w-5 h-5" />}
            />
            
            <Input
              type="password"
              label="Новий пароль"
              placeholder="Введіть новий пароль"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              icon={<Lock className="w-5 h-5" />}
            />

            <Button
              fullWidth
              size="lg"
              onClick={handleResetPassword}
              loading={loading}
              disabled={!otp || !newPassword}
            >
              Змінити пароль
            </Button>
            
            <button
              onClick={() => setStep('email')}
              className="w-full text-gray-400 text-sm hover:text-white transition-colors pt-4"
            >
              Назад
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex flex-col">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <h1 className="text-4xl text-white mb-3 text-center">
            Забули пароль?
          </h1>
          <p className="text-gray-400 mb-8 text-center">
            Введіть вашу електронну пошту, і ми надішлемо вам інструкції для відновлення пароля
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-500 text-sm mb-4">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <Input
              type="email"
              label="Електронна пошта"
              placeholder="vasya@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
            />

            <Button
              fullWidth
              size="lg"
              onClick={handleSendLink}
              loading={loading}
              disabled={!email}
            >
              Надіслати код
            </Button>

            <button
              onClick={onBack}
              className="w-full text-gray-400 text-sm hover:text-white transition-colors"
            >
              Повернутися до входу
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
