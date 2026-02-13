const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const authRoute = require('./routes/auth');
const userRoute = require('./routes/users');
const notificationRoute = require('./routes/notifications');
const deliveryRoute = require('./routes/deliveries');
const supportRoute = require('./routes/support');

dotenv.config();

const app = express();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('DB Connection Successfull!'))
  .catch((err) => {
    console.error('DB Connection Error:', err);
  });

app.use('/api/auth', authRoute);
app.use('/api/users', userRoute);
app.use('/api/notifications', notificationRoute);
app.use('/api/deliveries', deliveryRoute);
app.use('/api/support', supportRoute);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend server is running on port ${PORT}`);
});
