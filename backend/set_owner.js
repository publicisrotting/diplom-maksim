const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const email = process.argv[2];

if (!email) {
  console.log('Будь ласка, вкажіть email як аргумент.');
  console.log('Використання: node set_owner.js user@example.com');
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Підключення до БД успішне...');
    
    // Case insensitive search
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') } 
    });
    
    if (!user) {
      console.log(`Користувача з email "${email}" не знайдено!`);
      process.exit(1);
    }
    
    user.role = 'owner';
    await user.save();
    
    console.log(`✅ Успішно! Користувачу ${user.email} надано права OWNER (Власник).`);
    console.log('Тепер ви можете перезайти в акаунт, щоб побачити зміни.');
    
    process.exit(0);
  })
  .catch((err) => {
    console.error('Помилка:', err);
    process.exit(1);
  });
