import { useState, useEffect } from 'react';

// Auth Screens
import { SplashScreen } from './components/auth/SplashScreen';
import { LoginScreen } from './components/auth/LoginScreen';
import { SignUpScreen } from './components/auth/SignUpScreen';
import { PhoneVerificationScreen } from './components/auth/PhoneVerificationScreen';
import { ForgotPasswordScreen } from './components/auth/ForgotPasswordScreen';

// Onboarding
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';

// Main Screens
import { NewHomeScreen } from './components/main/NewHomeScreen';
import { MapScreen } from './components/main/MapScreen';
import { MessagesScreen } from './components/main/MessagesScreen';

// Original Screens (Updated)
import { OrderDetailsScreen } from './components/OrderDetailsScreen';
import { OrderHistoryScreen } from './components/OrderHistoryScreen';
import { LiveTrackingScreen } from './components/LiveTrackingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AddressManagementScreen } from './components/AddressManagementScreen';
import { PaymentMethodsScreen } from './components/PaymentMethodsScreen';
import { NotificationsScreen } from './components/NotificationsScreen';
import { SecurityScreen } from './components/SecurityScreen';
import { HelpSupportScreen } from './components/HelpSupportScreen';
import { DocumentationScreen } from './components/DocumentationScreen';

// Delivery Flow
import { CreateDeliveryFlow } from './components/delivery/CreateDeliveryFlow';

// Extra Screens
import { QRScannerScreen } from './components/extra/QRScannerScreen';
import { SuccessScreen } from './components/extra/SuccessScreen';

// Navigation
import { BottomNav } from './components/BottomNav';

type Screen = 
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'signup'
  | 'phone-verification'
  | 'forgot-password'
  | 'home'
  | 'create-delivery'
  | 'order-history'
  | 'tracking'
  | 'map'
  | 'messages'
  | 'profile'
  | 'addresses'
  | 'payments'
  | 'notifications'
  | 'security'
  | 'help'
  | 'qr-scanner'
  | 'order-success'
  | 'order-details';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>(undefined);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
          headers: {
            token: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          if (response.status === 401 || response.status === 403) {
            console.log('Token expired or invalid, logging out...');
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            setIsAuthenticated(false);
          } else {
            // For other errors (500, etc), keep the user logged in to avoid disruption
            setIsAuthenticated(true);
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        // On network error, allow access (offline mode)
        setIsAuthenticated(true);
      }
    };

    checkAuth();
  }, []);

  const handleNavigate = (screen: string) => {
    setCurrentScreen(screen as Screen);
  };

  const handleBack = () => {
    setCurrentScreen('home');
  };

  const handleSplashComplete = () => {
    if (!isAuthenticated) {
      if (!hasSeenOnboarding) {
        setCurrentScreen('onboarding');
      } else {
        setCurrentScreen('login');
      }
    } else {
      setCurrentScreen('home');
    }
  };

  const handleOnboardingComplete = () => {
    setHasSeenOnboarding(true);
    setCurrentScreen('login');
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentScreen('home');
  };

  const handleSignUp = () => {
    setIsAuthenticated(true);
    setCurrentScreen('home');
  };

  const handleVerification = () => {
    setIsAuthenticated(true);
    setCurrentScreen('home');
  };

  const handleDeliveryComplete = () => {
    setCurrentScreen('order-success');
  };

  const handleOrderSelect = (orderId: string) => {
    setSelectedOrderId(orderId);
    setCurrentScreen('order-details');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentScreen('login');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen onComplete={handleSplashComplete} />;
      
      case 'onboarding':
        return <OnboardingFlow onComplete={handleOnboardingComplete} />;
      
      case 'login':
        return <LoginScreen onLogin={handleLogin} onNavigate={handleNavigate} />;
      
      case 'signup':
        return <SignUpScreen onSignUp={handleSignUp} onNavigate={handleNavigate} />;
      
      case 'phone-verification':
        return <PhoneVerificationScreen onVerify={handleVerification} onBack={() => setCurrentScreen('signup')} />;
      
      case 'forgot-password':
        return <ForgotPasswordScreen onBack={() => setCurrentScreen('login')} onSuccess={() => setCurrentScreen('login')} />;
      
      case 'home':
        return <NewHomeScreen onNavigate={handleNavigate} />;
      
      case 'create-delivery':
        return <CreateDeliveryFlow onComplete={handleDeliveryComplete} onBack={handleBack} />;
      
      case 'order-history':
        return <OrderHistoryScreen onBack={handleBack} onNavigate={handleNavigate} onOrderSelect={handleOrderSelect} />;
      
      case 'order-details':
        return <OrderDetailsScreen onBack={() => setCurrentScreen('order-history')} onNavigate={handleNavigate} orderId={selectedOrderId} />;

      case 'tracking':
        return <LiveTrackingScreen onBack={handleBack} />;
      
      case 'map':
        return <MapScreen />;
      
      case 'messages':
        return <MessagesScreen onNavigate={handleNavigate} />;
      
      case 'profile':
        return <ProfileScreen onBack={handleBack} onNavigate={handleNavigate} onLogout={handleLogout} />;
      
      case 'addresses':
        return <AddressManagementScreen onBack={() => setCurrentScreen('profile')} />;
      
      case 'payments':
        return <PaymentMethodsScreen onBack={() => setCurrentScreen('profile')} />;
      
      case 'notifications':
        return <NotificationsScreen onBack={() => setCurrentScreen('profile')} />;
      
      case 'security':
        return <SecurityScreen onBack={() => setCurrentScreen('profile')} onLogout={handleLogout} />;

      case 'help':
        return <HelpSupportScreen onBack={() => setCurrentScreen('profile')} onNavigate={handleNavigate} />;

      case 'documentation':
        return <DocumentationScreen onBack={() => setCurrentScreen('profile')} />;
      
      case 'qr-scanner':
        return <QRScannerScreen onBack={handleBack} onScanComplete={(data) => handleNavigate('tracking')} />;
      
      case 'order-success':
        return (
          <SuccessScreen
            title="Замовлення оформлено!"
            message="Ваше замовлення готується до доставки дроном. Відстежуйте його в реальному часі."
            actionLabel="Відстежити доставку"
            onAction={() => handleNavigate('tracking')}
          />
        );
      
      default:
        return <NewHomeScreen onNavigate={handleNavigate} />;
    }
  };

  const showBottomNav = isAuthenticated && !['splash', 'onboarding', 'login', 'signup', 'phone-verification', 'create-delivery', 'qr-scanner', 'order-success', 'addresses', 'payments', 'notifications', 'help', 'documentation'].includes(currentScreen);

  return (
    <div className="max-w-md mx-auto relative bg-[#0a0e1a] min-h-screen">
      {renderScreen()}
      {showBottomNav && (
        <BottomNav activeScreen={currentScreen} onNavigate={handleNavigate} />
      )}
    </div>
  );
}