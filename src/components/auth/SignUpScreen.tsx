import { useState } from 'react';
import { User, Mail, Lock, Phone } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';

interface SignUpScreenProps {
  onSignUp: () => void;
  onNavigate: (screen: string) => void;
}

export function SignUpScreen({ onSignUp, onNavigate }: SignUpScreenProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState('');

  const handleSignUp = async () => {
    setLoading(true);
    setError('');

    // Check for English characters only
    const isEnglishOnly = /^[\x20-\x7E]*$/.test(formData.password);
    if (!isEnglishOnly) {
      setError('Пароль має містити тільки англійські літери, цифри та символи');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Щось пішло не так');
      }

      // Store token immediately
      if (data.token) {
        localStorage.setItem('token', data.token);
      }

      onSignUp();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex flex-col pb-8">
      {/* Header */}
      <div className="px-6 pt-16 pb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl mb-2 text-white">
            Створити обліковий запис
          </h1>
          <p className="text-gray-400">Приєднуйтесь до SkyDrop сьогодні</p>
        </motion.div>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-5"
        >
          <Input
            type="text"
            label="Повне ім'я"
            placeholder="Іван Петренко"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            icon={<User className="w-5 h-5" />}
          />

          <Input
            type="email"
            label="Електронна пошта"
            placeholder="vasya@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            icon={<Mail className="w-5 h-5" />}
          />

          <Input
            type="tel"
            label="Номер телефону"
            placeholder="+380 (XX) XXX-XX-XX"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            icon={<Phone className="w-5 h-5" />}
          />

          <Input
            type="password"
            label="Пароль"
            placeholder="Створіть надійний пароль"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            icon={<Lock className="w-5 h-5" />}
          />

          {/* Password Requirements */}
          <div className="bg-[#141824] rounded-xl p-4 border border-[#00f0ff]/10">
            <p className="text-gray-400 text-sm mb-2">Пароль повинен містити:</p>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center gap-2 text-gray-400">
                <div className={`w-1.5 h-1.5 rounded-full ${formData.password.length >= 8 ? 'bg-green-400' : 'bg-gray-600'}`} />
                Мінімум 8 символів
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <div className={`w-1.5 h-1.5 rounded-full ${/[A-Z]/.test(formData.password) ? 'bg-green-400' : 'bg-gray-600'}`} />
                Одну велику літеру
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <div className={`w-1.5 h-1.5 rounded-full ${/[0-9]/.test(formData.password) ? 'bg-green-400' : 'bg-gray-600'}`} />
                Одну цифру
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <div className={`w-1.5 h-1.5 rounded-full ${/^[\x20-\x7E]*$/.test(formData.password) && formData.password.length > 0 ? 'bg-green-400' : 'bg-gray-600'}`} />
                Тільки латинські літери
              </li>
            </ul>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-500 text-sm">
              {error}
            </div>
          )}

          {/* Terms & Conditions */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="w-5 h-5 mt-0.5 rounded border-[#00f0ff]/30 bg-[#141824] text-[#00f0ff] focus:ring-[#00f0ff]"
            />
            <span className="text-gray-400 text-sm">
              Я погоджуюсь з{' '}
              <button className="text-[#00f0ff] hover:underline">
                Умовами використання
              </button>{' '}
              та{' '}
              <button className="text-[#00f0ff] hover:underline">
                Політикою конфіденційності
              </button>
            </span>
          </label>

          <Button
            fullWidth
            size="lg"
            onClick={handleSignUp}
            loading={loading}
            disabled={!agreedToTerms}
          >
            Створити обліковий запис
          </Button>


        </motion.div>
      </div>

      {/* Footer */}
      <div className="px-6 pt-6 text-center">
        <p className="text-gray-400">
          Вже є обліковий запис?{' '}
          <button
            onClick={() => onNavigate('login')}
            className="text-[#00f0ff] hover:underline"
          >
            Увійти
          </button>
        </p>
      </div>
    </div>
  );
}