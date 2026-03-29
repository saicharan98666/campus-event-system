/**
 * Seed Script - Creates demo admin, student, and sample events.
 * Run: node seed.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Event = require('./models/Event');
const Notification = require('./models/Notification');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Event.deleteMany({});
    await Notification.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@campus.edu',
      password: 'admin123',
      role: 'admin',
      department: 'Administration',
    });

    // Create student
    const student = await User.create({
      name: 'John Student',
      email: 'student@campus.edu',
      password: 'student123',
      role: 'student',
      department: 'Computer Science',
      rollNumber: '21CS001',
    });

    console.log('👤 Created demo users');

    // Sample events
    const events = [
      {
        title: 'National Level Hackathon 2025',
        description: 'A 24-hour hackathon where teams build innovative solutions for real-world problems. Open to all departments. Amazing prizes worth ₹50,000!',
        category: 'Technical',
        venue: 'Main Auditorium & Innovation Lab',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        time: '09:00',
        registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        capacity: 200,
        clubName: 'Tech Club',
        organizer: admin._id,
        status: 'upcoming',
        tags: ['coding', 'hackathon', 'prize', 'teams'],
        prize: '₹50,000 total prize pool',
        fee: 0,
      },
      {
        title: 'Cultural Fiesta - Annual Day 2025',
        description: 'Celebrate our campus annual day with performances, dance, music, drama, and art exhibitions. Everyone is invited to participate and showcase their talents.',
        category: 'Cultural',
        venue: 'Open Air Theatre',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        time: '17:00',
        registrationDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        capacity: 500,
        clubName: 'Cultural Committee',
        organizer: admin._id,
        status: 'upcoming',
        tags: ['dance', 'music', 'drama', 'art'],
        prize: 'Trophies and certificates',
        fee: 0,
      },
      {
        title: 'Inter-College Cricket Tournament',
        description: 'Annual cricket tournament between top engineering colleges. Form your team of 11 players and compete for the championship trophy.',
        category: 'Sports',
        venue: 'College Cricket Ground',
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        time: '08:00',
        registrationDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        capacity: 150,
        clubName: 'Sports Club',
        organizer: admin._id,
        status: 'upcoming',
        tags: ['cricket', 'sports', 'inter-college'],
        prize: 'Championship Trophy + ₹10,000',
        fee: 100,
      },
      {
        title: 'Machine Learning Workshop',
        description: 'Hands-on workshop on Machine Learning fundamentals, neural networks, and practical applications using Python and TensorFlow. Beginner-friendly.',
        category: 'Workshop',
        venue: 'Computer Lab 3',
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        time: '10:00',
        registrationDeadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        capacity: 60,
        clubName: 'AI & ML Club',
        organizer: admin._id,
        status: 'upcoming',
        tags: ['ML', 'python', 'AI', 'tensorflow'],
        prize: '',
        fee: 200,
      },
      {
        title: 'Career Development Seminar',
        description: 'Industry experts from top tech companies share insights on resume building, interview prep, and career growth. Placement cell event.',
        category: 'Seminar',
        venue: 'Seminar Hall 1',
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        time: '11:00',
        registrationDeadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        capacity: 300,
        clubName: 'Placement Cell',
        organizer: admin._id,
        status: 'upcoming',
        tags: ['career', 'placement', 'interview', 'resume'],
        prize: '',
        fee: 0,
      },
      {
        title: 'Science Exhibition 2025',
        description: 'Present your innovative science projects and experiments. Open to all departments. Best projects will be selected for state-level competition.',
        category: 'Academic',
        venue: 'Science Block Corridor',
        date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        time: '09:30',
        registrationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        capacity: 100,
        clubName: 'Science Club',
        organizer: admin._id,
        status: 'upcoming',
        tags: ['science', 'project', 'exhibition', 'innovation'],
        prize: 'Best Project Trophy',
        fee: 50,
      },
    ];

    await Event.insertMany(events);
    console.log(`📅 Created ${events.length} sample events`);

    // Send welcome notification
    await Notification.create({
      title: 'Welcome to CampusEvents! 🎉',
      message: 'The campus event management platform is now live! Explore upcoming events, register online, and stay updated. Check out the exciting events lined up for this semester.',
      type: 'success',
      recipients: 'all',
      sentBy: admin._id,
    });

    console.log('🔔 Created welcome notification');
    console.log('\n✅ Seed complete!');
    console.log('──────────────────────────────');
    console.log('Admin:   admin@campus.edu   / admin123');
    console.log('Student: student@campus.edu / student123');
    console.log('──────────────────────────────');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
