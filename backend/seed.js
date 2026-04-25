const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Task = require('./models/Task');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@taskmanager.com',
      password: 'admin123',
      role: 'admin',
    });

    // Create regular users
    const user1 = await User.create({
      name: 'Alice Johnson',
      email: 'alice@taskmanager.com',
      password: 'user123',
      role: 'user',
    });

    const user2 = await User.create({
      name: 'Bob Smith',
      email: 'bob@taskmanager.com',
      password: 'user123',
      role: 'user',
    });

    console.log('👤 Created users');

    // Create sample tasks
    const tasks = [
      {
        title: 'Design landing page',
        description: 'Create a modern landing page for the product.',
        status: 'in-progress',
        priority: 'high',
        assignedTo: user1._id,
        createdBy: admin._id,
        tags: ['design', 'frontend'],
      },
      {
        title: 'Write unit tests',
        description: 'Write unit tests for the authentication module.',
        status: 'pending',
        priority: 'medium',
        assignedTo: user1._id,
        createdBy: admin._id,
        tags: ['testing'],
      },
      {
        title: 'Setup CI/CD pipeline',
        description: 'Configure GitHub Actions for automated deployments.',
        status: 'completed',
        priority: 'high',
        assignedTo: user2._id,
        createdBy: admin._id,
        tags: ['devops'],
      },
      {
        title: 'API documentation',
        description: 'Document all API endpoints using Swagger.',
        status: 'pending',
        priority: 'low',
        assignedTo: user2._id,
        createdBy: admin._id,
        tags: ['docs'],
      },
      {
        title: 'Database optimization',
        description: 'Optimize MongoDB queries for better performance.',
        status: 'pending',
        priority: 'medium',
        assignedTo: user1._id,
        createdBy: admin._id,
        tags: ['backend', 'database'],
      },
    ];

    await Task.insertMany(tasks);
    console.log('📋 Created sample tasks');

    console.log('\n🎉 Seed complete!');
    console.log('────────────────────────────────');
    console.log('Admin:  admin@taskmanager.com / admin123');
    console.log('User 1: alice@taskmanager.com / user123');
    console.log('User 2: bob@taskmanager.com   / user123');
    console.log('────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();
