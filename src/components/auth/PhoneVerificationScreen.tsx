import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';
import { Smartphone, ArrowLeft } from 'lucide-react';

interface PhoneVerificationScreenProps {
  onVerify: () => void;
  onBack: () => void;
}

export function PhoneVerificationScreen({ onVerify, onBack }: PhoneVerificationScreenProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onVerify();
    }, 1500);
  };

  const handleResend = () => {
    setResendTimer(60);
    // Logic to resend OTP
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex flex-col">
      {/* Header */}
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-[#00f0ff] blur-2xl opacity-30 rounded-full" />
              <div className="relative bg-gradient-to-br from-[#00f0ff] to-[#0080ff] p-6 rounded-3xl">
                <Smartphone className="w-12 h-12 text-[#0a0e1a]" />
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl mb-2 text-white">
              Підтвердьте телефон
            </h1>
            <p className="text-gray-400 mb-2">
              Ми надіслали код на
            </p>
            <p className="text-[#00f0ff]">+380 (XX) XXX-XX-XX</p>
          </div>

          {/* OTP Inputs */}
          <div className="flex gap-3 justify-center mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-14 h-14 text-center text-2xl bg-[#141824] text-white rounded-xl border-2 border-[#00f0ff]/20 focus:border-[#00f0ff] focus:outline-none transition-colors"
              />
            ))}
          </div>

          {/* Verify Button */}
          <Button
            fullWidth
            size="lg"
            onClick={handleVerify}
            loading={loading}
            disabled={otp.some(digit => !digit)}
          >
            Підтвердити код
          </Button>

          {/* Resend */}
          <div className="mt-6 text-center">
            {resendTimer > 0 ? (
              <p className="text-gray-400">
                Надіслати код повторно через{' '}
                <span className="text-[#00f0ff]">{resendTimer}с</span>
              </p>
            ) : (
              <button
                onClick={handleResend}
                className="text-[#00f0ff] hover:underline"
              >
                Надіслати код повторно
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}