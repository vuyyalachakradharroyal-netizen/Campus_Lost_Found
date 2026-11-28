const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

dotenv.config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_lost_found');
  console.log('MongoDB Connected for seeding...');
};

const seedData = async () => {
  try {
    await connectDB();

    const existingCounts = await Promise.all([User.countDocuments(), Item.countDocuments(), Claim.countDocuments()]);
    if (existingCounts.some(count => count > 0)) {
      throw new Error('Database is not empty. Seed cancelled to protect existing records. Use a fresh development database to load demo data.');
    }

    // Create users
    const adminPassword = 'admin123';
    const userPassword = await bcrypt.hash('user123', 10); // insertMany does not run save middleware

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@saiuniversity.edu.in',
      password: adminPassword,
      role: 'admin',
      studentId: 'ADMIN001'
    });

    const users = await User.insertMany([
      {
        name: 'Rahul Sharma',
        email: 'rahul@saiuniversity.edu.in',
        password: userPassword,
        studentId: 'CS2026001',
        phone: '9876543210'
      },
      {
        name: 'Priya Patel',
        email: 'priya@saiuniversity.edu.in',
        password: userPassword,
        studentId: 'CS2026002',
        phone: '9876543211'
      },
      {
        name: 'Amit Kumar',
        email: 'amit@saiuniversity.edu.in',
        password: userPassword,
        studentId: 'CS2026003',
        phone: '9876543212'
      },
      {
        name: 'Sneha Reddy',
        email: 'sneha@saiuniversity.edu.in',
        password: userPassword,
        studentId: 'CS2026004',
        phone: '9876543213'
      }
    ]);

    console.log('Users created');

    // Sample items (12 records)
    const items = await Item.insertMany([
      {
        title: 'Black Backpack with Laptop',
        description: 'Nike black backpack containing a Dell laptop and notebooks. Lost near the library entrance.',
        category: 'Bags',
        type: 'lost',
        location: 'Central Library',
        building: 'Library Block',
        dateReported: new Date('2026-11-10'),
        status: 'open',
        reportedBy: users[0]._id,
        contactInfo: '9876543210'
      },
      {
        title: 'Student ID Card - CS2026005',
        description: 'Sai University student ID card found near the cafeteria entrance.',
        category: 'ID Cards',
        type: 'found',
        location: 'Cafeteria',
        building: 'Student Centre',
        dateReported: new Date('2026-11-12'),
        status: 'open',
        reportedBy: users[1]._id
      },
      {
        title: 'iPhone 14 Pro - Blue Case',
        description: 'Lost my iPhone 14 Pro with a blue silicone case. Last seen in the computer lab.',
        category: 'Electronics',
        type: 'lost',
        location: 'Computer Lab 3',
        building: 'School of Computing',
        dateReported: new Date('2026-11-15'),
        status: 'open',
        reportedBy: users[2]._id,
        contactInfo: '9876543212'
      },
      {
        title: 'Calculus Textbook - Stewart',
        description: 'Found a Calculus Early Transcendentals textbook by James Stewart on a bench near the sports complex.',
        category: 'Books',
        type: 'found',
        location: 'Sports Complex',
        building: 'Sports Block',
        dateReported: new Date('2026-11-08'),
        status: 'open',
        reportedBy: users[3]._id
      },
      {
        title: 'AirPods Pro with Case',
        description: 'White AirPods Pro left in the lecture hall after morning class.',
        category: 'Electronics',
        type: 'found',
        location: 'Lecture Hall 201',
        building: 'Academic Block A',
        dateReported: new Date('2026-11-18'),
        status: 'open',
        reportedBy: users[0]._id
      },
      {
        title: 'Blue Water Bottle - Hydro Flask',
        description: 'Lost my blue 32oz Hydro Flask water bottle near the basketball court.',
        category: 'Accessories',
        type: 'lost',
        location: 'Basketball Court',
        building: 'Sports Complex',
        dateReported: new Date('2026-11-20'),
        status: 'open',
        reportedBy: users[1]._id
      },
      {
        title: 'Keys with Red Keychain',
        description: 'Set of keys with a red Sai University keychain found in the parking lot.',
        category: 'Keys',
        type: 'found',
        location: 'Parking Lot B',
        building: 'Main Campus',
        dateReported: new Date('2026-11-14'),
        status: 'open',
        reportedBy: users[2]._id
      },
      {
        title: 'Grey Hoodie - Size M',
        description: 'Lost a grey Uniqlo hoodie (size M) in the gym locker room.',
        category: 'Clothing',
        type: 'lost',
        location: 'Gym Locker Room',
        building: 'Sports Complex',
        dateReported: new Date('2026-11-16'),
        status: 'open',
        reportedBy: users[3]._id
      },
      {
        title: 'USB-C Hub - 7-in-1',
        description: 'Found a silver USB-C multiport hub left in the lab after the evening session.',
        category: 'Electronics',
        type: 'found',
        location: 'Hardware Lab',
        building: 'School of Computing',
        dateReported: new Date('2026-11-19'),
        status: 'open',
        reportedBy: users[0]._id
      },
      {
        title: 'Spectacles with Black Frame',
        description: 'Black framed spectacles found in the reading room of the library.',
        category: 'Accessories',
        type: 'found',
        location: 'Library Reading Room',
        building: 'Library Block',
        dateReported: new Date('2026-11-11'),
        status: 'claimed',
        reportedBy: users[1]._id
      },
      {
        title: 'Wallet - Brown Leather',
        description: 'Lost brown leather wallet containing some cash and cards near the ATM.',
        category: 'Accessories',
        type: 'lost',
        location: 'Near ATM',
        building: 'Student Centre',
        dateReported: new Date('2026-11-21'),
        status: 'open',
        reportedBy: users[2]._id,
        contactInfo: '9876543212'
      },
      {
        title: 'Scientific Calculator - Casio fx-991',
        description: 'Casio fx-991EX calculator found on a desk in Classroom 105.',
        category: 'Electronics',
        type: 'found',
        location: 'Classroom 105',
        building: 'Academic Block B',
        dateReported: new Date('2026-11-17'),
        status: 'open',
        reportedBy: users[3]._id
      }
    ]);

    console.log(`${items.length} items created`);

    // Sample claims
    await Claim.create({
      item: items[1]._id,
      claimedBy: users[0]._id,
      message: 'This is my student ID. I lost it yesterday near the cafeteria.',
      proofDescription: 'My name and photo match the ID. Student ID number is CS2026005.',
      status: 'pending'
    });

    await Claim.create({
      item: items[9]._id,
      claimedBy: users[2]._id,
      message: 'These are my spectacles. I left them in the library reading room.',
      proofDescription: 'Black frame, slight scratch on the left lens.',
      status: 'approved',
      reviewedBy: admin._id,
      reviewNote: 'Verified successfully',
      reviewedAt: new Date()
    });

    console.log('Sample claims created');
    console.log('\n=== Seed completed successfully ===');
    console.log('Admin login: admin@saiuniversity.edu.in / admin123');
    console.log('User login:  rahul@saiuniversity.edu.in / user123');
    console.log('             priya@saiuniversity.edu.in / user123');
    console.log('             (and other users with user123)');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
