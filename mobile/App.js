import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, SafeAreaView, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { useCameraPermissions, CameraView } from 'expo-camera';
import { useEffect, useState, useRef } from 'react';


const HOST_IP = '192.168.3.117';
const WEB_PORT = 5173;
const PRIMARY_URL = `http://${HOST_IP}:${WEB_PORT}`;
const FALLBACK_URL = `http://localhost:${WEB_PORT}`;

export default function App() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [isScannerActive, setIsScannerActive] = useState(false);
  const [flashMode, setFlashMode] = useState('off'); // 'off' | 'on'
  const webViewRef = useRef(null);
  const [webUrl, setWebUrl] = useState(PRIMARY_URL);
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (!cameraPermission?.granted) {
        await requestCameraPermission();
      }
    })();
  }, [cameraPermission]);

  const checkBiometrics = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      webViewRef.current?.postMessage(JSON.stringify({
        type: 'BIOMETRIC_AVAILABILITY',
        available: hasHardware && isEnrolled,
        types: types
      }));
    } catch (e) {
      console.log('Biometric check error:', e);
    }
  };

  const handleBiometricAuth = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        webViewRef.current?.postMessage(JSON.stringify({
          type: 'BIOMETRIC_RESULT',
          success: false,
          error: 'Biometrics not available or not enrolled'
        }));
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Підтвердіть вхід',
        fallbackLabel: 'Використати пароль',
        cancelLabel: 'Скасувати',
        disableDeviceFallback: false,
      });

      webViewRef.current?.postMessage(JSON.stringify({
        type: 'BIOMETRIC_RESULT',
        success: result.success,
        error: result.error
      }));
    } catch (error) {
      webViewRef.current?.postMessage(JSON.stringify({
        type: 'BIOMETRIC_RESULT',
        success: false,
        error: error.message
      }));
    }
  };

  const handleSaveToken = async (token) => {
    try {
      await SecureStore.setItemAsync('user_token', token, {
        requireAuthentication: true,
        keychainAccessible: SecureStore.WHEN_UNLOCKED
      });
      webViewRef.current?.postMessage(JSON.stringify({ type: 'TOKEN_SAVED', success: true }));
    } catch (e) {
      webViewRef.current?.postMessage(JSON.stringify({ type: 'TOKEN_SAVED', success: false, error: e.message }));
    }
  };

  const handleLoginWithBiometrics = async () => {
    try {
      const token = await SecureStore.getItemAsync('user_token', {
        requireAuthentication: true
      });
      
      if (token) {
        webViewRef.current?.postMessage(JSON.stringify({ type: 'BIOMETRIC_LOGIN_SUCCESS', token }));
      } else {
        webViewRef.current?.postMessage(JSON.stringify({ type: 'BIOMETRIC_LOGIN_FAIL', error: 'No token found' }));
      }
    } catch (e) {
      webViewRef.current?.postMessage(JSON.stringify({ type: 'BIOMETRIC_LOGIN_FAIL', error: e.message }));
    }
  };

  const sendLocationToWebView = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest
        });
        if (webViewRef.current) {
          webViewRef.current.postMessage(JSON.stringify({
            type: 'LOCATION_UPDATE',
            payload: location
          }));
        }
      } else {
        console.log('Location permission denied');
      }
    } catch (error) {
      console.log('Error getting location:', error);
    }
  };

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'START_CAMERA') {
        setIsScannerActive(true);
      } else if (data.type === 'STOP_CAMERA') {
        setIsScannerActive(false);
        setFlashMode('off');
      } else if (data.type === 'TOGGLE_FLASH') {
        setFlashMode(prev => prev === 'on' ? 'off' : 'on');
      } else if (data.type === 'GET_LOCATION') {
        sendLocationToWebView();
      } else if (data.type === 'BIOMETRIC_AUTH') {
        handleBiometricAuth();
      } else if (data.type === 'CHECK_BIOMETRICS') {
        checkBiometrics();
      } else if (data.type === 'SAVE_TOKEN') {
        handleSaveToken(data.token);
      } else if (data.type === 'LOGIN_WITH_BIOMETRICS') {
        handleLoginWithBiometrics();
      } else if (data.type === 'log') {
        console.log('WebView:', ...data.args);
      } else if (data.type === 'error') {
        console.error('WebView Error:', ...data.args);
      } else if (data.type === 'warn') {
        console.warn('WebView Warn:', ...data.args);
      }
    } catch (e) {
      // Ignore non-JSON messages
    }
  };

  const handleBarcodeScanned = ({ data }) => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'QR_SCANNED', data }));
    }
  };

  const debugging = `
    const consoleLog = console.log;
    const consoleError = console.error;
    const consoleWarn = console.warn;
    
    console.log = (...args) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'log', args }));
      consoleLog(...args);
    };
    
    console.error = (...args) => {
      const formattedArgs = args.map(arg => {
        if (arg instanceof Error) {
          return {
            message: arg.message,
            stack: arg.stack,
            name: arg.name
          };
        }
        return arg;
      });
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', args: formattedArgs }));
      consoleError(...args);
    };

  
  `;

  console.log('WEB_URL', webUrl);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#0a0e1a" />
      <View style={styles.contentContainer}>
        {isScannerActive && cameraPermission?.granted && (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={flashMode === 'on'}
            onBarcodeScanned={handleBarcodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["qr"],
            }}
          />
        )}
        <WebView 
          ref={webViewRef}
          source={{ uri: webUrl }} 
          style={[styles.webview, isScannerActive && { backgroundColor: 'transparent' }]}
          containerStyle={isScannerActive ? { backgroundColor: 'transparent' } : undefined}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          geolocationEnabled={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          startInLoadingState={true}
          scalesPageToFit={true}
          injectedJavaScript={debugging}
          onMessage={handleMessage}
          onLoadEnd={sendLocationToWebView}
          onError={() => {
            if (Platform.OS === 'ios' && !triedFallback) {
              setTriedFallback(true);
              setWebUrl(FALLBACK_URL);
            }
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a', // Dark background to match app theme
    paddingTop: Platform.OS === 'android' ? 30 : 0
  },
  contentContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#0a0e1a',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent'
  },
});
