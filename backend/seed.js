require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Aarav Mehta', specialization: 'Cardiologist', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Priya Shah', specialization: 'Dermatologist', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Patel', specialization: 'Orthopedic', consultationFee: 600, isAvailable: false },
  ]);
  await User.deleteOne({ email: 'doctor@medislot.com' });
  const hashedPassword = await bcrypt.hash('doctor123', 10);
  await User.create({
    name: 'Dr. Aarav Mehta',
    email: 'doctor@medislot.com',
    password: hashedPassword,
    phone: '9876543210',
    role: 'doctor',
  });
  console.log('Seeded 3 doctors and 1 doctor login (doctor@medislot.com / doctor123)');
  await mongoose.disconnect();
}
seed().catch((err) => { console.error(err); process.exit(1); });
