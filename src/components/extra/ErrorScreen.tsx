import { AlertCircle, WifiOff, ServerCrash, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';

interface ErrorScreenProps {
  type: 'network' | 'server' | 'general';
  onRetry?: () => void;
  onBack?: () => void;
}

export function ErrorScreen({ type, onRetry, onBack }: ErrorScreenProps) {
  const errors = {
    network: {
      icon: WifiOff,
      title: 'No Connection',
      description: 'Please check your internet connection and try again',
      color: 'from-yellow-500 to-orange-500',
    },
    server: {
      icon: ServerCrash,
      title: 'Server Error',
      description: 'Something went wrong on our end. We're working on it!',
      color: 'from-red-500 to-pink-500',
    },
    general: {
      icon: AlertCircle,
      title: 'Oops! Something Went Wrong',
      description: 'An unexpected error occurred. Please try again',
      color: 'from-orange-500 to-red-500',
    },
  };

  const error = errors[type];
  const ErrorIcon = error.icon;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0e1a] px-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="mb-8"
      >
        <div className="relative">
          <div className={`absolute inset-0 bg-gradient-to-br ${error.color} blur-3xl opacity-30 rounded-full`} />
          <div className={`relative bg-gradient-to-br ${error.color} p-8 rounded-3xl`}>
            <ErrorIcon className="w-20 h-20 text-white" />
          </div>
        </div>
      </motion.div>

      <h2 className="text-3xl text-white mb-3">{error.title}</h2>
      <p className="text-gray-400 mb-8 max-w-sm">{error.description}</p>

      <div className="space-y-3 w-full max-w-sm">
        {onRetry && (
          <Button
            fullWidth
            size="lg"
            onClick={onRetry}
            icon={<RefreshCw className="w-5 h-5" />}
          >
            Try Again
          </Button>
        )}
        {onBack && (
          <Button
            fullWidth
            size="md"
            variant="outline"
            onClick={onBack}
          >
            Go Back
          </Button>
        )}
      </div>
    </div>
  );
}
