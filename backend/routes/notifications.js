const Notification = require('../models/Notification');
const { verifyToken } = require('../middleware/verifyToken');
const router = require('express').Router();

// GET ALL NOTIFICATIONS
router.get('/', verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(notifications);
  } catch (err) {
    res.status(500).json(err);
  }
});

// CREATE NOTIFICATION (Internal or for testing)
router.post('/', verifyToken, async (req, res) => {
  const newNotification = new Notification({
    userId: req.user.id,
    ...req.body,
  });

  try {
    const savedNotification = await newNotification.save();
    res.status(200).json(savedNotification);
  } catch (err) {
    res.status(500).json(err);
  }
});

// MARK AS READ
router.put('/:id/read', verifyToken, async (req, res) => {
  try {
    const updatedNotification = await Notification.findByIdAndUpdate(
      req.params.id,
      { $set: { isRead: true } },
      { new: true }
    );
    res.status(200).json(updatedNotification);
  } catch (err) {
    res.status(500).json(err);
  }
});

// DELETE NOTIFICATION
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.status(200).json("Notification has been deleted...");
  } catch (err) {
    res.status(500).json(err);
  }
});

// MARK ALL AS READ
router.put('/mark-all-read', verifyToken, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );
    res.status(200).json("All notifications marked as read");
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
