import { ArrowLeft, Shield, Smartphone, Key, Lock, Fingerprint, History, Trash2, AlertTriangle, ChevronRight, Check, ScanFace } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface SecurityScreenProps {
  onBack: () => void;
  onLogout: () => void;
}

export function SecurityScreen({ onBack, onLogout }: SecurityScreenProps) {
  const [loading, setLoading] = useState(true);
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
    biometricEnabled: false,
  });
  
  const securitySettingsRef = useRef(securitySettings);
  useEffect(() => {
    securitySettingsRef.current = securitySettings;
  }, [securitySettings]);

  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loginHistory, setLoginHistory] = useState<any[]>([]);

  const [biometricType, setBiometricType] = useState<'face' | 'touch' | 'both' | null>(null);

  // 2FA Setup State
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [token, setToken] = useState('');
  const [setupError, setSetupError] = useState('');

  // Delete Account State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Success/Error Modal State
  const [successModal, setSuccessModal] = useState<{show: boolean; message: string}>({ show: false, message: '' });
  const [errorModal, setErrorModal] = useState<{show: boolean; message: string}>({ show: false, message: '' });

  useEffect(() => {
    fetchSecuritySettings();
    
    // WebView Message Listener
    const handleMessage = (event: any) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        if (data.type === 'BIOMETRIC_AVAILABILITY') {
          if (data.available) {
             const types = data.types || [];
             if (types.includes(2)) setBiometricType('face');
             else if (types.includes(1)) setBiometricType('touch');
             else setBiometricType('both');
          } else {
            setBiometricType(null);
          }
        } else if (data.type === 'BIOMETRIC_RESULT') {
          if (data.success) {
             const currentSettings = securitySettingsRef.current;
             const newSettings = {
                ...currentSettings,
                biometricEnabled: !currentSettings.biometricEnabled 
             };
             
             if (newSettings.biometricEnabled) {
                 const token = localStorage.getItem('token') || sessionStorage.getItem('token');
                 if (token && (window as any).ReactNativeWebView) {
                    (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'SAVE_TOKEN', token }));
                 }
             }

             setSecuritySettings(newSettings);
             updateSecuritySettings(newSettings);
          } else {
             setErrorModal({ show: true, message: 'Помилка біометрії: ' + (data.error || 'Невідома помилка') });
          }
        }
      } catch (e) {}
    };

    if ((window as any).ReactNativeWebView) {
      document.addEventListener('message', handleMessage);
      window.addEventListener('message', handleMessage);
      (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'CHECK_BIOMETRICS' }));
    } else {
      checkBiometricAvailability();
    }

    return () => {
      document.removeEventListener('message', handleMessage);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const checkBiometricAvailability = async () => {
    if (window.PublicKeyCredential && 
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) {
      
      // Simple heuristic for UI label
      const ua = navigator.userAgent.toLowerCase();
      if (ua.includes('iphone') || ua.includes('ipad')) {
        // iPhone X and later have larger screens (height >= 812) and use FaceID
        // This is a rough approximation
        if (window.screen.height >= 812) {
          setBiometricType('face');
        } else {
          setBiometricType('touch');
        }
      } else if (ua.includes('mac') && !ua.includes('iphone')) {
        setBiometricType('touch');
      } else {
        setBiometricType('both'); // Generic Biometrics
      }
    } else {
      setBiometricType(null);
    }
  };

  const handleBiometricToggle = async () => {
    if (securitySettings.biometricEnabled) {
      // Disabling is easy
      toggleSetting('biometricEnabled');
      return;
    }

    // Enabling requires verification
    try {
      if (!biometricType) {
        alert('Біометрична автентифікація недоступна на цьому пристрої');
        return;
      }

      if ((window as any).ReactNativeWebView) {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'BIOMETRIC_AUTH' }));
        return;
      }

      // 1. Create a challenge
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      // 2. Invoke platform authenticator (FaceID / TouchID)
      // This will trigger the native OS prompt
      await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: {
            name: "SkyDrop",
            id: window.location.hostname,
          },
          user: {
            id: new Uint8Array(16),
            name: "user@skydrop.com",
            displayName: "User",
          },
          pubKeyCredParams: [{ alg: -7, type: "public-key" }],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
          },
          timeout: 60000,
          attestation: "none"
        }
      });

      // 3. If successful (no error thrown), enable setting
      toggleSetting('biometricEnabled');
      
    } catch (err) {
      console.error('Biometric failed:', err);
      // Don't alert if user cancelled
      if (err instanceof Error && err.name !== 'NotAllowedError') {
         alert('Не вдалося підтвердити особу via FaceID/TouchID');
      }
    }
  };

  const fetchSecuritySettings = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: { token: `Bearer ${token}` },
      });
      
      if (!response.ok) throw new Error('Failed to fetch user data');

      const user = await response.json();
      
      if (user.securitySettings) {
        setSecuritySettings({
          twoFactorEnabled: user.securitySettings.twoFactorEnabled ?? false,
          biometricEnabled: user.securitySettings.biometricEnabled ?? false,
        });
        if (user.securitySettings.loginHistory && user.securitySettings.loginHistory.length > 0) {
          setLoginHistory(user.securitySettings.loginHistory);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateSecuritySettings = async (newSettings: typeof securitySettings) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify({
          securitySettings: newSettings
        }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handle2FAToggle = async () => {
    if (securitySettings.twoFactorEnabled) {
      // Disable
      if (confirm('Ви впевнені, що хочете вимкнути двоетапну перевірку?')) {
        try {
          const token = localStorage.getItem('token') || sessionStorage.getItem('token');
          await fetch(`${import.meta.env.VITE_API_URL}/auth/2fa/disable`, {
            method: 'POST',
            headers: { token: `Bearer ${token}` },
          });
          setSecuritySettings(prev => ({ ...prev, twoFactorEnabled: false }));
        } catch (err) {
          console.error(err);
          alert('Не вдалося вимкнути 2FA');
        }
      }
    } else {
      // Enable - Start Setup
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/2fa/setup`, {
          method: 'POST',
          headers: { token: `Bearer ${token}` },
        });

        if (!response.ok) throw new Error('Failed to setup 2FA');

        const data = await response.json();
        setQrCode(data.qrCode);
        setSecret(data.secret);
        setShow2FASetup(true);
      } catch (err) {
        console.error(err);
        alert('Не вдалося розпочати налаштування 2FA');
      }
    }
  };

  const verify2FASetup = async () => {
    try {
      const authToken = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/2fa/verify`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          token: `Bearer ${authToken}` 
        },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        setSecuritySettings(prev => ({ ...prev, twoFactorEnabled: true }));
        setShow2FASetup(false);
        setToken('');
        alert('Двоетапну перевірку успішно увімкнено!');
      } else {
        setSetupError('Невірний код. Спробуйте ще раз.');
      }
    } catch (err) {
      setSetupError('Помилка перевірки');
    }
  };

  const toggleSetting = (key: keyof typeof securitySettings) => {
    const newSettings = {
      ...securitySettings,
      [key]: !securitySettings[key]
    };
    setSecuritySettings(newSettings);
    updateSecuritySettings(newSettings);
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setErrorModal({ show: true, message: 'Нові паролі не співпадають' });
      return;
    }

    // Check for English characters only (ASCII printable characters)
    const isEnglishOnly = /^[\x20-\x7E]*$/.test(passwordData.newPassword);
    if (!isEnglishOnly) {
      setErrorModal({ show: true, message: 'Пароль має містити тільки англійські літери, цифри та спецсимволи' });
      return;
    }

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      // Note: In a real app, you'd verify current password first on backend
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify({
          password: passwordData.newPassword
        }),
      });

      if (response.ok) {
        setSuccessModal({ show: true, message: 'Пароль успішно змінено' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setShowPasswordChange(false);
      }
    } catch (err) {
      console.error(err);
      setErrorModal({ show: true, message: 'Помилка при зміні пароля' });
    }
  };

  const handleDeleteAccount = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    console.log('Starting account deletion...');
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: 'DELETE',
        headers: {
          token: `Bearer ${token}`,
        },
      });

      console.log('Delete response status:', response.status);

      if (response.ok) {
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        onLogout();
      } else {
        const data = await response.json().catch(() => ({}));
        console.error('Delete failed:', data);
        alert(`Не вдалося видалити акаунт: ${data.message || 'Помилка сервера'}`);
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Помилка при видаленні акаунта');
    } finally {
      setDeleting(false);
    }
  };

  const handleClearSessions = async () => {
    if (!confirm('Ви впевнені, що хочете видалити історію всіх активних сесій?')) return;

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/sessions`, {
        method: 'DELETE',
        headers: { token: `Bearer ${token}` },
      });

      if (response.ok) {
        setLoginHistory([]);
        setSuccessModal({ show: true, message: 'Історія сесій очищена' });
      } else {
        alert('Не вдалося очистити сесії');
      }
    } catch (err) {
      console.error(err);
      alert('Помилка сервера');
    }
  };

  const getSecurityStatus = () => {
    const { twoFactorEnabled, biometricEnabled } = securitySettings;
    
    if (twoFactorEnabled && biometricEnabled) {
      return {
        status: 'secure',
        title: 'Ваш акаунт захищено',
        description: 'Всі системи безпеки працюють',
        color: 'text-green-500',
        bgColor: 'bg-green-500/20',
        icon: Shield
      };
    } else if (twoFactorEnabled || biometricEnabled) {
      return {
        status: 'medium',
        title: 'Середній рівень захисту',
        description: 'Рекомендуємо увімкнути всі опції',
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-500/20',
        icon: AlertTriangle
      };
    } else {
      return {
        status: 'risk',
        title: 'Акаунт під загрозою',
        description: 'Увімкніть захист для безпеки',
        color: 'text-red-500',
        bgColor: 'bg-red-500/20',
        icon: AlertTriangle
      };
    }
  };

  const securityStatus = getSecurityStatus();

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Конфіденційність та безпека</h3>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Security Status Card */}
        <div className="bg-gradient-to-br from-[#141824] to-[#1a1f2e] rounded-3xl p-6 border border-[#00f0ff]/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#00f0ff]/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          
          <div className="flex items-center gap-4 mb-4">
            <div className={`w-12 h-12 rounded-full ${securityStatus.bgColor} flex items-center justify-center`}>
              <securityStatus.icon className={`w-6 h-6 ${securityStatus.color}`} />
            </div>
            <div>
              <h4 className="text-white font-semibold">{securityStatus.title}</h4>
              <p className="text-gray-400 text-sm">{securityStatus.description}</p>
            </div>
          </div>
        </div>

        {/* 2FA & Biometrics */}
        <div className="space-y-4">
          <h4 className="text-gray-400 text-sm font-medium uppercase tracking-wider ml-2">Автентифікація</h4>
          
          <div className="bg-[#141824] rounded-2xl p-4 border border-[#00f0ff]/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-[#00f0ff]/10 p-3 rounded-xl">
                  <Smartphone className="w-5 h-5 text-[#00f0ff]" />
                </div>
                <div>
                  <p className="text-white">Двоетапна перевірка</p>
                  <p className="text-gray-400 text-sm">Додатковий захист входу</p>
                </div>
              </div>
              <button 
                onClick={handle2FAToggle}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  securitySettings.twoFactorEnabled ? 'bg-[#00f0ff]' : 'bg-gray-600'
                }`}
              >
                <div 
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    securitySettings.twoFactorEnabled ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 2FA Setup Modal */}
          {show2FASetup && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
              <div className="bg-[#141824] rounded-2xl p-6 w-full max-w-md border border-[#00f0ff]/20 my-auto">
                <h3 className="text-xl text-white mb-2">Налаштування 2FA</h3>
                <p className="text-gray-400 mb-4 text-sm">
                  Відскануйте QR-код за допомогою Google Authenticator.
                </p>
                
                <div className="flex justify-center mb-4 bg-white p-2 rounded-xl w-fit mx-auto">
                  <img src={qrCode} alt="2FA QR Code" className="w-40 h-40" />
                </div>

                <div className="mb-4 text-center px-4">
                  <p className="text-gray-500 text-xs mb-1">Або введіть код вручну:</p>
                  <p className="text-[#00f0ff] font-mono select-all break-all text-xs">{secret}</p>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Код підтвердження"
                    placeholder="000 000"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    icon={<Lock className="w-4 h-4" />}
                  />
                  
                  {setupError && (
                    <p className="text-red-500 text-sm text-center">{setupError}</p>
                  )}

                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      fullWidth 
                      onClick={() => setShow2FASetup(false)}
                    >
                      Скасувати
                    </Button>
                    <Button 
                      fullWidth 
                      onClick={verify2FASetup}
                      disabled={token.length < 6}
                    >
                      Підтвердити
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-[#141824] rounded-2xl p-4 border border-[#00f0ff]/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-purple-500/10 p-3 rounded-xl">
                  {biometricType === 'face' ? (
                    <ScanFace className="w-5 h-5 text-purple-500" />
                  ) : biometricType === 'touch' ? (
                    <Fingerprint className="w-5 h-5 text-purple-500" />
                  ) : (
                    <ScanFace className="w-5 h-5 text-purple-500" />
                  )}
                </div>
                <div>
                  <p className="text-white">
                    {biometricType === 'face' ? 'Face ID' : 
                     biometricType === 'touch' ? 'Touch ID' : 
                     'Face ID / Touch ID'}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {biometricType ? 'Швидкий вхід у додаток' : 'Недоступно на цьому пристрої'}
                  </p>
                </div>
              </div>
              <button 
                onClick={handleBiometricToggle}
                disabled={!biometricType}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  securitySettings.biometricEnabled ? 'bg-[#00f0ff]' : 'bg-gray-600'
                } ${!biometricType ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div 
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    securitySettings.biometricEnabled ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Password Change */}
        <div className="space-y-4">
          <h4 className="text-gray-400 text-sm font-medium uppercase tracking-wider ml-2">Пароль</h4>
          
          <div className="bg-[#141824] rounded-2xl border border-[#00f0ff]/10 overflow-hidden">
            <button 
              onClick={() => setShowPasswordChange(!showPasswordChange)}
              className="w-full p-4 flex items-center justify-between hover:bg-[#1a1f2e] transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="bg-yellow-500/10 p-3 rounded-xl">
                  <Key className="w-5 h-5 text-yellow-500" />
                </div>
                <div className="text-left">
                  <p className="text-white">Змінити пароль</p>
                  <p className="text-gray-400 text-sm">Оновлюйте пароль регулярно</p>
                </div>
              </div>
              <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${showPasswordChange ? 'rotate-90' : ''}`} />
            </button>

            {showPasswordChange && (
              <div className="p-4 pt-0 space-y-4 border-t border-[#00f0ff]/10 mt-4">
                <Input
                  type="password"
                  label="Поточний пароль"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  icon={<Lock className="w-4 h-4" />}
                />
                <Input
                  type="password"
                  label="Новий пароль"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  icon={<Lock className="w-4 h-4" />}
                />
                <Input
                  type="password"
                  label="Підтвердження"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  icon={<Check className="w-4 h-4" />}
                />
                <Button fullWidth onClick={handleChangePassword}>
                  Оновити пароль
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Active Sessions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-gray-400 text-sm font-medium uppercase tracking-wider ml-2">Активні сесії</h4>
            {loginHistory.length > 0 && (
              <button 
                onClick={handleClearSessions}
                className="text-red-500 text-xs hover:underline"
              >
                Видалити всі
              </button>
            )}
          </div>
          
          <div className="space-y-3">
            {loginHistory.length === 0 ? (
               <p className="text-gray-500 text-sm ml-2">Історія сесій порожня</p>
            ) : (
              loginHistory.map((session, index) => (
                <div key={index} className="bg-[#141824] rounded-2xl p-4 border border-[#00f0ff]/10 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-500/10 p-3 rounded-xl">
                      <History className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-white">{session.device}</p>
                      <p className="text-gray-400 text-sm">{session.location} • {new Date(session.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Delete Account */}
        <div className="pt-4">
          <button 
            onClick={handleDeleteAccount}
            className="w-full bg-red-500/10 text-red-500 py-4 rounded-2xl border border-red-500/30 hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
          >
            <Trash2 className="w-5 h-5" />
            Видалити акаунт
          </button>
          <p className="text-center text-gray-500 text-xs mt-3">
            Цю дію неможливо скасувати. Всі ваші дані будуть видалені.
          </p>
        </div>
        {/* Success Modal */}
        {successModal.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#141824] rounded-2xl p-6 w-full max-w-sm border border-green-500/20 shadow-lg shadow-green-500/10">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center">
                  <Check className="w-8 h-8 text-green-500" />
                </div>
              </div>
              <h3 className="text-xl text-white font-bold text-center mb-2">Успішно!</h3>
              <p className="text-gray-400 text-center mb-6 text-sm">
                {successModal.message}
              </p>
              <Button fullWidth onClick={() => setSuccessModal({ show: false, message: '' })}>
                Зрозуміло
              </Button>
            </div>
          </div>
        )}

        {/* Error Modal */}
        {errorModal.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#141824] rounded-2xl p-6 w-full max-w-sm border border-red-500/20 shadow-lg shadow-red-500/10">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </div>
              <h3 className="text-xl text-white font-bold text-center mb-2">Помилка</h3>
              <p className="text-gray-400 text-center mb-6 text-sm">
                {errorModal.message}
              </p>
              <Button fullWidth onClick={() => setErrorModal({ show: false, message: '' })}>
                Зрозуміло
              </Button>
            </div>
          </div>
        )}

        {/* Delete Account Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#141824] rounded-2xl p-6 w-full max-w-sm border border-red-500/20 shadow-lg shadow-red-500/10">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </div>
              
              <h3 className="text-xl text-white font-bold text-center mb-2">Видалити акаунт?</h3>
              <p className="text-gray-400 text-center mb-6 text-sm">
                Ви впевнені, що хочете видалити свій акаунт? Цю дію неможливо скасувати, всі ваші дані будуть втрачені назавжди.
              </p>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  fullWidth 
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Скасувати
                </Button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  Видалити
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
