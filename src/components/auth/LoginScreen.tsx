import { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, Shield, ArrowLeft, ScanFace } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';


interface LoginScreenProps {
  onLogin: () => void;
  onNavigate: (screen: string) => void;
}

export function LoginScreen({ onLogin, onNavigate }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  
  // 2FA State
  const [show2FAInput, setShow2FAInput] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [locationString, setLocationString] = useState<string | undefined>(undefined);

  useEffect(() => {
    // Get location for login history
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=uk`
          );
          const data = await response.json();
          
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.state;
            const country = data.address.country;
            if (city && country) {
              setLocationString(`${city}, ${country}`);
            } else if (data.display_name) {
               // Fallback to parts of display name if structured address is incomplete
               const parts = data.display_name.split(', ');
               // Usually City, Country are near the end or beginning depending on format, 
               // but safe to just take the first 2-3 parts or just send it all if short?
               // Let's stick to City, Country if possible.
               setLocationString(data.display_name); 
            }
          }
        } catch (e) {
          console.error('Error fetching location:', e);
        }
      }, (err) => {
        setLocationString(undefined);
      });
    }
  }, []);

  useEffect(() => {
    const handleMessage = (event: any) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        if (data.type === 'BIOMETRIC_AVAILABILITY') {
          setBiometricAvailable(data.available);
        } else if (data.type === 'BIOMETRIC_LOGIN_SUCCESS') {
          handleBiometricSuccess(data.token);
        } else if (data.type === 'BIOMETRIC_LOGIN_FAIL') {
          setError('Біометричний вхід не вдався: ' + (data.error || ''));
          setLoading(false);
        }
      } catch (e) {}
    };

    if ((window as any).ReactNativeWebView) {
      document.addEventListener('message', handleMessage);
      window.addEventListener('message', handleMessage);
      (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'CHECK_BIOMETRICS' }));
    }

    return () => {
      document.removeEventListener('message', handleMessage);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const handleBiometricLogin = () => {
     setLoading(true);
     setError('');
     (window as any).ReactNativeWebView?.postMessage(JSON.stringify({ type: 'LOGIN_WITH_BIOMETRICS' }));
  };

  const handleBiometricSuccess = async (token: string) => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
          headers: {
            token: `Bearer ${token}`,
          },
        });
        
        if (!response.ok) throw new Error('Failed to verify token');

        const userProfile = await response.json();
        
        localStorage.setItem('token', token);
        localStorage.setItem('user_profile', JSON.stringify(userProfile));
        
        onLogin();
      } catch (err) {
        setError('Помилка авторизації');
      } finally {
        setLoading(false);
      }
  };



  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email, 
          password,
          code: show2FAInput ? twoFactorCode : undefined,
          location: locationString
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Щось пішло не так');
      }

      // Check for 2FA requirement
      if (data.requires2FA) {
        setShow2FAInput(true);
        setLoading(false);
        return;
      }

      // Store token based on rememberMe preference
      if (rememberMe) {
        localStorage.setItem('token', data.token);
      } else {
        sessionStorage.setItem('token', data.token);
      }
      
      // Store user profile
      const { token: _t, ...userProfile } = data;
      localStorage.setItem('user_profile', JSON.stringify(userProfile));
      
      onLogin();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex flex-col">
      {/* Header */}
      <div className="px-6 pt-16 pb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl mb-2 text-white">
            З поверненням
          </h1>
          <p className="text-gray-400">Увійдіть, щоб продовжити</p>
        </motion.div>
      </div>

      {/* Form */}
      <div className="flex-1 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-500 text-sm">
              {error}
            </div>
          )}

          {show2FAInput ? (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[#00f0ff]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-[#00f0ff]" />
                </div>
                <h3 className="text-xl text-white font-medium">Двоетапна перевірка</h3>
                <p className="text-gray-400 text-sm mt-2">
                  Введіть 6-значний код з вашого додатку Authenticator
                </p>
              </div>

              <Input
                type="text"
                label="Код підтвердження"
                placeholder="000 000"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                icon={<Lock className="w-5 h-5" />}
                autoFocus
              />

              <Button
                fullWidth
                size="lg"
                onClick={handleLogin}
                loading={loading}
                disabled={twoFactorCode.length < 6}
              >
                Підтвердити
              </Button>

              <button
                onClick={() => {
                  setShow2FAInput(false);
                  setTwoFactorCode('');
                  setError('');
                }}
                className="w-full text-center text-gray-400 text-sm hover:text-white transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Повернутися назад
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <Input
                type="email"
                label="Електронна пошта"
                placeholder="vasya@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-5 h-5" />}
              />

              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  label="Пароль"
                  placeholder="Введіть ваш пароль"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<Lock className="w-5 h-5" />}
                  iconPosition="left"
                  className="pr-10"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-[42px] text-gray-400 hover:text-[#00f0ff] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#00f0ff]/30 bg-[#141824] text-[#00f0ff] focus:ring-[#00f0ff]"
                  />
                  <span className="text-gray-400 text-sm">Запам'ятати мене</span>
                </label>
                <button
                  onClick={() => onNavigate('forgot-password')}
                  className="text-[#00f0ff] text-sm hover:underline"
                >
                  Забули пароль?
                </button>
              </div>

              <Button
                fullWidth
                size="lg"
                onClick={handleLogin}
                loading={loading}
              >
                Увійти
              </Button>

              {biometricAvailable && (
                <>
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#00f0ff]/10" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-[#0a0e1a] text-gray-400">Або продовжити через</span>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="md"
                    className="w-full border-[#00f0ff]/50 text-[#00f0ff] hover:bg-[#00f0ff]/10"
                    onClick={handleBiometricLogin}
                  >
                    <ScanFace className="w-5 h-5 mr-2" />
                    Увійти через Face ID
                  </Button>
                </>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Footer */}
      <div className="px-6 py-8 text-center">
        <p className="text-gray-400">
          Немає облікового запису?{' '}
          <button
            onClick={() => onNavigate('signup')}
            className="text-[#00f0ff] hover:underline"
          >
            Зареєструватися
          </button>
        </p>
      </div>
    </div>
  );
}
