const User = require('../models/User');
const Delivery = require('../models/Delivery');
const { verifyToken, verifyTokenAndAuthorization } = require('../middleware/verifyToken');
const router = require('express').Router();
const bcrypt = require('bcryptjs');

// GET ALL USERS (Admin/Owner only)
router.get('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user.role !== 'admin' && user.role !== 'owner') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json(err);
  }
});

// UPDATE USER ROLE (Owner only)
router.put('/:id/role', verifyToken, async (req, res) => {
  try {
    const requester = await User.findById(req.user.id);
    if (requester.role !== 'owner') {
      return res.status(403).json({ message: 'Only Owner can change roles' });
    }

    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
       return res.status(400).json({ message: 'Invalid role' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role: role } },
      { new: true }
    ).select('-password');
    
    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(500).json(err);
  }
});

// UPDATE USER (Admin/Owner only)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const requester = await User.findById(req.user.id);
    if (requester.role !== 'admin' && requester.role !== 'owner') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Prevent modifying sensitive fields directly if needed, 
    // but for now we trust admins to update profile info including addresses
    const { password, ...updateData } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    ).select('-password');

    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update user', error: err });
  }
});

// GET USER (ME)
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Calculate stats dynamically
    const deliveries = await Delivery.find({ userId: req.user.id });
    const ordersCount = deliveries.length;
    const totalSpent = deliveries.reduce((sum, item) => sum + (item.price || 0), 0);
    
    // Update user stats if they differ
    if (user.ordersCount !== ordersCount || user.totalSpent !== totalSpent) {
      user.ordersCount = ordersCount;
      user.totalSpent = totalSpent;
      await user.save();
    }

    const { password, passwordHash, ...others } = user._doc;
    
    // Map 'name' to 'fullName' if needed for old data
    if (!others.fullName && others.name) {
      others.fullName = others.name;
    }

    res.status(200).json(others);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося отримати дані користувача', error: err });
  }
});

// UPDATE USER (ME)
router.put('/me', verifyToken, async (req, res) => {
  if (req.body.password) {
    const salt = await bcrypt.genSalt(10);
    req.body.password = await bcrypt.hash(req.body.password, salt);
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: req.body,
      },
      { new: true }
    );
    const { password, ...others } = updatedUser._doc;
    res.status(200).json(others);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося оновити профіль', error: err });
  }
});

// DELETE USER (ME)
router.delete('/me', verifyToken, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.status(200).json({ message: 'Акаунт успішно видалено' });
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося видалити акаунт', error: err });
  }
});

// ADD ADDRESS
router.post('/me/addresses', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    const newAddress = {
      label: req.body.label,
      address: req.body.address,
      lat: req.body.lat,
      lng: req.body.lng,
      details: req.body.details,
      isDefault: req.body.isDefault || false,
    };

    // If new address is default, unset other defaults
    if (newAddress.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    } else if (user.addresses.length === 0) {
      // First address is always default
      newAddress.isDefault = true;
    }

    user.addresses.push(newAddress);
    await user.save();

    res.status(200).json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося додати адресу', error: err });
  }
});

// DELETE ADDRESS
router.delete('/me/addresses/:addressId', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.addresses = user.addresses.filter(addr => addr._id.toString() !== req.params.addressId);
    await user.save();
    res.status(200).json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося видалити адресу', error: err });
  }
});

// UPDATE ADDRESS (including set as default)
router.put('/me/addresses/:addressId', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === req.params.addressId);

    if (addressIndex === -1) {
      return res.status(404).json({ message: 'Адресу не знайдено' });
    }

    // Update fields
    if (req.body.label) user.addresses[addressIndex].label = req.body.label;
    if (req.body.address) user.addresses[addressIndex].address = req.body.address;
    if (req.body.details) user.addresses[addressIndex].details = req.body.details;
    
    if (req.body.isDefault !== undefined) {
      if (req.body.isDefault) {
        // If setting as default, unset others
        user.addresses.forEach(addr => addr.isDefault = false);
        user.addresses[addressIndex].isDefault = true;
      } else {
        user.addresses[addressIndex].isDefault = false;
      }
    }

    await user.save();
    res.status(200).json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося оновити адресу', error: err });
  }
});

// ADD PAYMENT METHOD
router.post('/me/payment-methods', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Simple determination of card type based on first digit (just for demo)
    let type = 'visa';
    if (req.body.cardNumber.startsWith('5')) type = 'mastercard';
    if (req.body.cardNumber.startsWith('3')) type = 'amex';

    const newPaymentMethod = {
      type,
      last4: req.body.cardNumber.slice(-4),
      expiry: req.body.expiry,
      holderName: req.body.holderName,
      isDefault: req.body.isDefault || false,
    };

    // If new method is default, unset other defaults
    if (newPaymentMethod.isDefault) {
      user.paymentMethods.forEach(pm => pm.isDefault = false);
    } else if (user.paymentMethods.length === 0) {
      // First method is always default
      newPaymentMethod.isDefault = true;
    }

    user.paymentMethods.push(newPaymentMethod);
    await user.save();

    res.status(200).json(user.paymentMethods);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося додати карту', error: err });
  }
});

// DELETE PAYMENT METHOD
router.delete('/me/payment-methods/:id', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.paymentMethods = user.paymentMethods.filter(pm => pm._id.toString() !== req.params.id);
    await user.save();
    res.status(200).json(user.paymentMethods);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося видалити карту', error: err });
  }
});

// UPDATE PAYMENT METHOD (set default)
router.put('/me/payment-methods/:id', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const pmIndex = user.paymentMethods.findIndex(pm => pm._id.toString() === req.params.id);

    if (pmIndex === -1) {
      return res.status(404).json({ message: 'Карту не знайдено' });
    }

    if (req.body.isDefault !== undefined) {
      if (req.body.isDefault) {
        user.paymentMethods.forEach(pm => pm.isDefault = false);
        user.paymentMethods[pmIndex].isDefault = true;
      } else {
        user.paymentMethods[pmIndex].isDefault = false;
      }
    }

    await user.save();
    res.status(200).json(user.paymentMethods);
  } catch (err) {
    res.status(500).json({ message: 'Не вдалося оновити карту', error: err });
  }
});

module.exports = router;
