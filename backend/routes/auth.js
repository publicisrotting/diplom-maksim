const router = require('express').Router();
const User = require('../models/User');
const Notification = require('../models/Notification');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');

const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const { verifyToken } = require('../middleware/verifyToken');
const geoip = require('geoip-lite');





// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Користувач з такою поштою вже існує' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      fullName,
      email,
      phone,
      password: hashedPassword,
    });

    const savedUser = await newUser.save();

    // Create token
    const token = jwt.sign({ id: savedUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(201).json({
      message: 'Користувач успішно зареєстрований',
      user: {
        id: savedUser._id,
        fullName: savedUser.fullName,
        email: savedUser.email,
        phone: savedUser.phone,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: 'Щось пішло не так під час реєстрації', error: err });
  }
});

// 2FA SETUP
router.post('/2fa/setup', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const secret = speakeasy.generateSecret({
      name: `SkyDrop (${user.email})`,
    });

    user.securitySettings.twoFactorSecret = secret.base32;
    await user.save();

    qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
      if (err) {
        return res.status(500).json({ message: 'Error generating QR code' });
      }
      res.json({ secret: secret.base32, qrCode: data_url });
    });
  } catch (err) {
    res.status(500).json({ message: 'Error setting up 2FA', error: err });
  }
});

// 2FA VERIFY (Enable)
router.post('/2fa/verify', verifyToken, async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user.id);

    const verified = speakeasy.totp.verify({
      secret: user.securitySettings.twoFactorSecret,
      encoding: 'base32',
      token: token,
    });

    if (verified) {
      user.securitySettings.twoFactorEnabled = true;
      await user.save();
      res.json({ message: '2FA enabled successfully' });
    } else {
      res.status(400).json({ message: 'Invalid token' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Error verifying 2FA', error: err });
  }
});

// 2FA DISABLE
router.post('/2fa/disable', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.securitySettings.twoFactorEnabled = false;
    user.securitySettings.twoFactorSecret = undefined;
    await user.save();
    res.json({ message: '2FA disabled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error disabling 2FA', error: err });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(401).json({ message: 'Невірні дані для входу!' });
    }

    // Support both 'password' (new schema) and 'passwordHash' (old data)
    const dbPassword = user.password || user.passwordHash;
    
    if (!dbPassword) {
       console.error('User has no password field');
       return res.status(401).json({ message: 'Невірні дані для входу!' });
    }

    const isPasswordValid = await bcrypt.compare(req.body.password, dbPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Невірні дані для входу!' });
    }

    // Check 2FA
    if (user.securitySettings && user.securitySettings.twoFactorEnabled) {
      const { code } = req.body;
      if (!code) {
        return res.status(200).json({ requires2FA: true });
      }

      const verified = speakeasy.totp.verify({
        secret: user.securitySettings.twoFactorSecret,
        encoding: 'base32',
        token: code,
      });

      if (!verified) {
        return res.status(401).json({ message: 'Невірний код 2FA!' });
      }
    }

    // Add Login History
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const device = parseUserAgent(userAgent);
    
    // Prefer location provided by client, otherwise try IP
    let location = req.body.location;
    if (!location) {
        location = getLocationFromIp(ip);
    }
    
    if (!user.securitySettings) user.securitySettings = {};
    if (!user.securitySettings.loginHistory) user.securitySettings.loginHistory = [];
    
    user.securitySettings.loginHistory.push({
      device,
      location,
      ip: ip,
      date: new Date()
    });

    // Create Notification about new login
    const newNotification = new Notification({
      userId: user._id,
      title: 'Новий вхід в акаунт',
      message: `Помічено новий вхід у ваш акаунт з пристрою ${device} (${location}).`,
      type: 'warning'
    });
    await newNotification.save();
    
    // Keep last 10 sessions
    if (user.securitySettings.loginHistory.length > 10) {
      user.securitySettings.loginHistory = user.securitySettings.loginHistory.slice(-10);
    }

    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' });

    const { password, passwordHash, ...others } = user._doc;

    // Map 'name' to 'fullName' if needed for old data
    if (!others.fullName && others.name) {
      others.fullName = others.name;
    }

    res.status(200).json({ ...others, token });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Щось пішло не так під час входу', error: err.message || err });
  }
});

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({ message: 'Користувача з такою поштою не знайдено!' });
    }

    // Generate OTP (6 digits)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiry (1 hour)
    const expires = new Date();
    expires.setHours(expires.getHours() + 1);

    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = expires;
    await user.save();

    // Log OTP to console (Simulate email)
    console.log(`----------------------------------------`);
    console.log(`PASSWORD RESET OTP for ${user.email}: ${otp}`);
    console.log(`----------------------------------------`);

    res.status(200).json({ message: 'Код підтвердження надіслано на вашу пошту (дивіться консоль сервера)' });
  } catch (err) {
    res.status(500).json({ message: 'Щось пішло не так', error: err });
  }
});

// RESET PASSWORD
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    
    const user = await User.findOne({ 
      email, 
      resetPasswordOtp: otp,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Невірний або прострочений код!' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.resetPasswordOtp = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.status(200).json({ message: 'Пароль успішно змінено!' });
  } catch (err) {
    res.status(500).json({ message: 'Щось пішло не так', error: err });
  }
});

// CLEAR SESSIONS
router.delete('/sessions', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Clear login history
    if (user.securitySettings) {
      user.securitySettings.loginHistory = [];
      await user.save();
    }
    
    res.json({ message: 'Історія сесій успішно очищена' });
  } catch (err) {
    res.status(500).json({ message: 'Помилка при очищенні сесій', error: err });
  }
});

module.exports = router;

function getLocationFromIp(ip) {
  if (!ip) return 'Unknown Location';
  // Handle localhost
  if (ip === '::1' || ip === '127.0.0.1' || ip === '::ffff:127.0.0.1') {
    return 'Localhost';
  }
  
  // Clean up IP if it has ::ffff: prefix
  const cleanIp = ip.replace(/^.*:/, '');
  
  const geo = geoip.lookup(cleanIp);
  if (geo) {
    return `${geo.city ? geo.city + ', ' : ''}${geo.country}`;
  }
  return 'Unknown Location';
}

function parseUserAgent(ua) {
  if (!ua) return 'Unknown Device';
  if (ua.includes('iPhone')) return 'iPhone';
  if (ua.includes('iPad')) return 'iPad';
  if (ua.includes('Android')) return 'Android';
  if (ua.includes('Macintosh')) return 'Mac';
  if (ua.includes('Windows')) return 'Windows';
  return 'Desktop/Mobile';
}
