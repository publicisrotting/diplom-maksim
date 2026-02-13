const router = require('express').Router();
const Delivery = require('../models/Delivery');
const User = require('../models/User');
const { verifyToken } = require('../middleware/verifyToken');

// Generate unique tracking number
const generateTrackingNumber = () => {
  const prefix = 'DR';
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${random}`;
};

// CREATE DELIVERY
router.post('/', verifyToken, async (req, res) => {
  const trackingNumber = generateTrackingNumber();
  
  const newDelivery = new Delivery({
    userId: req.user.id,
    trackingNumber,
    ...req.body,
  });

  try {
    const savedDelivery = await newDelivery.save();
    
    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: {
        ordersCount: 1,
        totalSpent: savedDelivery.price || 0
      }
    });

    res.status(200).json(savedDelivery);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET USER DELIVERIES
router.get('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    let deliveries;
    
    if (user.role === 'admin' || user.role === 'owner') {
      deliveries = await Delivery.find().populate('userId', 'fullName email').sort({ createdAt: -1 });
    } else {
      deliveries = await Delivery.find({ userId: req.user.id }).sort({ createdAt: -1 });
    }
    
    res.status(200).json(deliveries);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET DELIVERY BY ID
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    const user = await User.findById(req.user.id);
    
    if (delivery.userId.toString() !== req.user.id && user.role !== 'admin' && user.role !== 'owner') {
      return res.status(403).json("You can only view your own deliveries");
    }
    res.status(200).json(delivery);
  } catch (err) {
    res.status(500).json(err);
  }
});

// UPDATE DELIVERY
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) return res.status(404).json("Delivery not found");

    const user = await User.findById(req.user.id);
    
    // Allow user to update their own delivery (e.g. rating, cancel) or admin/owner
    if (delivery.userId.toString() !== req.user.id && user.role !== 'admin' && user.role !== 'owner') {
      return res.status(403).json("You can only update your own deliveries");
    }

    const updatedDelivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      {
        $set: req.body,
      },
      { new: true }
    );

    // Create notification if status changed
    if (req.body.status && req.body.status !== delivery.status) {
      let notificationTitle = '';
      let notificationMessage = '';
      let notificationType = 'info';

      switch (req.body.status) {
        case 'delivered':
          notificationTitle = 'Замовлення доставлено!';
          notificationMessage = `Ваше замовлення #${updatedDelivery.trackingNumber} успішно доставлено.`;
          notificationType = 'delivery';
          break;
        case 'in_transit':
          notificationTitle = 'Дрон в дорозі';
          notificationMessage = `Дрон з вашим замовленням #${updatedDelivery.trackingNumber} вже летить до вас.`;
          notificationType = 'delivery';
          break;
        case 'pickup':
          notificationTitle = 'Дрон прибув на точку видачі';
          notificationMessage = `Дрон очікує завантаження вашого замовлення #${updatedDelivery.trackingNumber}.`;
          notificationType = 'info';
          break;
        case 'cancelled':
          notificationTitle = 'Замовлення скасовано';
          notificationMessage = `Ваше замовлення #${updatedDelivery.trackingNumber} було скасовано.`;
          notificationType = 'error';
          break;
      }

      if (notificationTitle) {
        const newNotification = new Notification({
          userId: updatedDelivery.userId,
          title: notificationTitle,
          message: notificationMessage,
          type: notificationType
        });
        await newNotification.save();
      }
    }

    res.status(200).json(updatedDelivery);
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
