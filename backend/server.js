require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Models
const User = require('./models/User');
const Event = require('./models/Event');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(passport.initialize());

const { MongoMemoryServer } = require('mongodb-memory-server');

// Database Seeding Logic
const seedDatabase = async () => {
  try {
    // Check if test user exists
    let testUser = await User.findOne({ email: 'test@example.com' });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    if (!testUser) {
      testUser = await User.create({
        name: 'Test Organizer',
        email: 'test@example.com',
        password: hashedPassword,
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces'
      });
      console.log('✅ Default test user created (test@example.com / password123)');
    } else {
      // Always reset test user's password to password123 so they can log in
      testUser.password = hashedPassword;
      await testUser.save();
      console.log('✅ Default test user verified & password reset to password123');
    }

    // Seed events if no events exist
    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      // Create a few dummy events
      const dummyEvents = [
        {
          title: 'AI & Future Tech Hackathon',
          description: 'A 24-hour hackathon to build innovative AI solutions using modern LLM APIs.',
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          time: '09:00',
          location: 'Vibrant Tech Hub, Sector V, Salt Lake',
          price: 499,
          bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60',
          organizer: testUser._id,
          schedule: [
            { time: "09:00 AM", activity: "Registration & Coding Kit Distribution" },
            { time: "10:00 AM", activity: "Opening Keynote & Theme Announcement" },
            { time: "11:00 AM", activity: "Hacking Begins!" },
            { time: "01:00 PM", activity: "Lunch & Mentorship Session" }
          ],
          budgetBreakdown: [
            { item: "Swag & T-Shirts", estimatedCost: 15000 },
            { item: "Food & Drinks", estimatedCost: 20000 },
            { item: "Cash Prizes", estimatedCost: 15000 }
          ]
        },
        {
          title: 'Design Systems & UI/UX Seminar',
          description: 'Learn the principles of creating stunning design systems with Figma and TailwindCSS.',
          date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
          time: '14:30',
          location: 'Innovation Loft, Outer Ring Road',
          price: 0, // Free
          bannerUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60',
          organizer: testUser._id,
          schedule: [
            { time: "02:30 PM", activity: "Intro to Design System Architectures" },
            { time: "03:30 PM", activity: "Live Figma Component Design Workshop" },
            { time: "04:30 PM", activity: "Networking Coffee Break" }
          ],
          budgetBreakdown: [
            { item: "Snacks & Coffee", estimatedCost: 8000 },
            { item: "Venue Booking", estimatedCost: 12000 }
          ]
        }
      ];

      await Event.insertMany(dummyEvents);
      console.log('✅ Seeded database with default events');
    } else {
      console.log('ℹ️ Database already has events. Skipping event seed.');
    }
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
    await seedDatabase();
  } catch (err) {
    console.warn('⚠️ Failed to connect to local MongoDB. Starting In-Memory MongoDB for development...');
    try {
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log('✅ Connected to In-Memory MongoDB (Data will reset on restart)');
      await seedDatabase();
    } catch (memErr) {
      console.error('❌ In-Memory MongoDB also failed:', memErr);
    }
  }
};
connectDB();

// ==========================================
// Passport Google OAuth Setup
// ==========================================
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'dummy_client_id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy_client_secret',
    callbackURL: process.env.CALLBACK_URL || 'http://localhost:5000/auth/google/callback'
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists in our db
      let user = await User.findOne({ googleId: profile.id });
      if (!user) {
        // if not, create a new user
        user = await User.create({
          googleId: profile.id,
          name: profile.displayName,
          email: profile.emails[0].value,
          avatar: profile.photos[0].value
        });
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

// ==========================================
// Auth Routes
// ==========================================
// Local Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Local Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    if (!user.password) return res.status(400).json({ message: 'Please login with Google' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback', 
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    // Successful authentication, generate JWT token.
    const token = jwt.sign({ id: req.user._id, role: req.user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    // Redirect to frontend with token (In production, use secure cookies instead of URL params)
    res.redirect(`http://localhost:5173/login?token=${token}`);
  }
);

// Middleware to protect routes
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// ==========================================
// Event Routes
// ==========================================
// Create Event
app.post('/api/events', authMiddleware, async (req, res) => {
  try {
    const newEvent = new Event({
      ...req.body,
      organizer: req.user.id
    });
    const savedEvent = await newEvent.save();
    res.status(201).json(savedEvent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Events
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find().populate('organizer', 'name avatar');
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// AI Routes (Mocked for now, until API keys are provided)
// ==========================================
app.post('/api/ai/plan-event', async (req, res) => {
  const { prompt } = req.body; // e.g. "Tech Hackathon for 100 people in Rs. 50,000"
  
  try {
    // TODO: Replace with actual OpenAI/Gemini API call
    // const response = await openai.createCompletion({...})
    
    // Simulating AI Response
    const mockAiResponse = {
      schedule: [
        { time: "09:00 AM", activity: "Registration & Breakfast" },
        { time: "10:00 AM", activity: "Opening Ceremony" },
        { time: "11:00 AM", activity: "Hacking Begins" }
      ],
      budgetBreakdown: [
        { item: "Food & Beverage", estimatedCost: 20000 },
        { item: "Prizes", estimatedCost: 15000 },
        { item: "Venue & WiFi", estimatedCost: 10000 },
        { item: "Swag & Marketing", estimatedCost: 5000 }
      ],
      suggestedDescription: `Join us for the ultimate ${prompt.split(' ')[0] || 'Event'}! Experience innovation, networking, and exciting challenges.`
    };

    // Simulate network delay
    setTimeout(() => {
      res.json(mockAiResponse);
    }, 1500);

  } catch (error) {
    res.status(500).json({ error: 'AI generation failed' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
