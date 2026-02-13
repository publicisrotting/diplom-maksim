import { ArrowLeft, Flashlight, Image } from 'lucide-react';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerScreenProps {
  onBack: () => void;
  onScanComplete: (data: string) => void;
}

export function QRScannerScreen({ onBack, onScanComplete }: QRScannerScreenProps) {
  const [isFlashOn, setIsFlashOn] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Initialize scanner for file scanning only
    const html5QrCode = new Html5Qrcode("qr-reader-hidden");
    scannerRef.current = html5QrCode;

    // Send message to React Native to start native camera
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'START_CAMERA' }));
      
      // Inject global styles to force transparency on all layers
      const style = document.createElement('style');
      style.id = 'camera-transparency-fix';
      style.innerHTML = `
        html, body, #root, #root > div {
          background-color: transparent !important;
        }
        /* Ensure the scanner frame "hole" is truly transparent */
        .scanner-hole {
          background-color: transparent !important;
        }
      `;
      document.head.appendChild(style);
      
      // Prevent scrolling
      document.body.style.overflow = 'hidden';
    }

    const handleMessage = (event: MessageEvent) => {
      try {
        if (typeof event.data === 'string') {
           const data = JSON.parse(event.data);
           if (data.type === 'QR_SCANNED') {
             onScanComplete(data.data);
           }
        }
      } catch (e) {
        // Ignore
      }
    };

    // Listen for messages from React Native (Android) or Window (iOS)
    window.addEventListener('message', handleMessage);
    document.addEventListener('message', handleMessage as any);

    return () => {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'STOP_CAMERA' }));
      }
      
      // Remove global style fix
      const style = document.getElementById('camera-transparency-fix');
      if (style) {
        style.remove();
      }
      
      document.body.style.overflow = '';
      
      window.removeEventListener('message', handleMessage);
      document.removeEventListener('message', handleMessage as any);
      
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, [onScanComplete]);

  const toggleFlash = () => {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'TOGGLE_FLASH' }));
      setIsFlashOn(!isFlashOn);
    } else {
        alert("Ліхтарик працює лише в мобільному додатку");
    }
  };

  const handleGalleryClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !scannerRef.current) return;

    try {
      const result = await scannerRef.current.scanFile(file, true);
      onScanComplete(result);
    } catch (err) {
      console.error("Error scanning file:", err);
      alert("Не вдалося розпізнати QR-код на зображенні");
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      {/* Hidden element for Html5Qrcode to attach to (required for initialization even if not used for camera) */}
      <div id="qr-reader-hidden" className="hidden"></div>

      {/* Header */}
      <div className="relative z-20 px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="flex flex-col items-center justify-center px-6">
        <h1 className="relative z-20 text-3xl text-white mb-2 text-center">
          Сканувати QR-код
        </h1>
        <p className="relative z-20 text-gray-400 mb-8 text-center">
          Наведіть камеру на QR-код, щоб відстежити посилку
        </p>

        {/* Scanner Frame */}
        {/* We use a massive box-shadow to create the 'hole' effect for the camera */}
        <div className="relative z-10 w-full max-w-sm aspect-square mb-8">
            {/* Shadow Caster */}
            <div 
                className="absolute inset-0 rounded-3xl scanner-hole"
                style={{ boxShadow: '0 0 0 9999px #0a0e1a' }}
            />
            
            {/* Inner Content */}
            <div className="absolute inset-0 rounded-3xl overflow-hidden scanner-hole">
              {/* Transparent center for camera */}
              <div className="w-full h-full bg-transparent" />
              
              {/* Overlay UI */}
              <div className="absolute inset-0 pointer-events-none">
                  {/* Scanner Animation */}
                  <motion.div
                  className="absolute inset-0"
                  animate={{
                      background: [
                      'linear-gradient(180deg, transparent 0%, rgba(0,240,255,0.1) 50%, transparent 100%)',
                      'linear-gradient(180deg, transparent 0%, rgba(0,240,255,0.1) 50%, transparent 100%)',
                      ],
                      y: ['0%', '100%'],
                  }}
                  transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'linear',
                  }}
                  />

                  {/* Corner Markers */}
                  <div className="absolute top-4 left-4 w-8 h-8 border-t-4 border-l-4 border-[#00f0ff]" />
                  <div className="absolute top-4 right-4 w-8 h-8 border-t-4 border-r-4 border-[#00f0ff]" />
                  <div className="absolute bottom-4 left-4 w-8 h-8 border-b-4 border-l-4 border-[#00f0ff]" />
                  <div className="absolute bottom-4 right-4 w-8 h-8 border-b-4 border-r-4 border-[#00f0ff]" />
              </div>
            </div>
        </div>

        {/* Controls */}
        <div className="relative z-20 flex gap-4 mb-8">
          <Button 
            variant="outline" 
            size="md"
            onClick={toggleFlash}
            className={isFlashOn ? "bg-[#00f0ff]/10 text-[#00f0ff] border-[#00f0ff]" : ""}
          >
            <Flashlight className="w-5 h-5" />
            Ліхтарик
          </Button>
          <Button variant="outline" size="md" onClick={handleGalleryClick}>
            <Image className="w-5 h-5" />
            Галерея
          </Button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        <div className="relative z-20 w-full max-w-sm">
          <div className="bg-[#141824] rounded-xl p-4 border border-[#00f0ff]/20 text-center">
            <p className="text-gray-400 text-sm">
              Розмістіть QR-код у рамці для автоматичного сканування
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}