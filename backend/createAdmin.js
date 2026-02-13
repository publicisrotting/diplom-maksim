const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('DB Connection Successfull!');

    const email = 'admin@dronedelivery.com';
    const password = 'admin';
    const fullName = 'Super Admin';

    // Check if admin exists
    let user = await User.findOne({ email });

    if (user) {
      console.log('Admin user already exists. Updating role to admin...');
      user.role = 'admin';
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
      await user.save();
      console.log('Admin updated successfully.');
    } else {
      console.log('Creating new admin user...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = new User({
        fullName,
        email,
        password: hashedPassword,
        role: 'admin',
        ordersCount: 0,
        totalSpent: 0,
        rating: 5.0
      });

      await user.save();
      console.log('Admin created successfully.');
    }

    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdmin();
