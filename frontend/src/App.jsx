import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Bot, MapPin, Users } from 'lucide-react';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateEvent from './pages/CreateEvent';
import Explore from './pages/Explore';

// Navbar Component
const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isAuthenticated = !!localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (isAuthPage) return null; // Don't show navbar on login/register

  return (
    <nav className="fixed w-full z-50 glass px-6 py-4 flex justify-between items-center">
      <Link to="/" className="flex items-center gap-2">
        <div className="bg-primary p-2 rounded-lg">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">EventGenius</span>
      </Link>
      <div className="hidden md:flex gap-8 text-sm font-medium text-text-secondary">
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
        <Link to="/explore" className="hover:text-white transition-colors">Explore</Link>
      </div>
      <div className="flex gap-4 items-center">
        {isAuthenticated ? (
          <button 
            onClick={handleLogout} 
            className="text-sm font-medium text-text-secondary hover:text-white transition-colors py-2 cursor-pointer"
          >
            Log out
          </button>
        ) : (
          <Link to="/login" className="text-sm font-medium text-text-secondary hover:text-white transition-colors py-2">Log in</Link>
        )}
        <Link to="/create-event" className="bg-primary hover:bg-primary-hover text-white px-5 py-2 rounded-full text-sm font-medium transition-all transform hover:scale-105 shadow-lg shadow-primary/30">
          Create Event
        </Link>
      </div>
    </nav>
  );
};

// Hero Section
const Hero = () => {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] mix-blend-screen animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-secondary/20 rounded-full blur-[150px] mix-blend-screen" />

      <div className="relative z-10 text-center max-w-4xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border-primary/30 text-primary mb-8"
        >
          <Bot className="w-4 h-4" />
          <span className="text-sm font-medium">AI-Powered Event Planning</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 mb-6 leading-tight"
        >
          Plan the Perfect Event <br /> in <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Minutes, Not Months.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl text-text-secondary mb-10 max-w-2xl mx-auto"
        >
          Generate schedules, calculate budgets, find venues, and manage tickets—all with the power of Artificial Intelligence.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link to="/create-event" className="bg-white text-background px-8 py-4 rounded-full text-base font-bold transition-transform hover:scale-105 flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(255,255,255,0.3)]">
            Start Planning <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/dashboard" className="glass-card px-8 py-4 rounded-full text-base font-bold text-white transition-all hover:bg-surface-hover flex items-center justify-center gap-2">
            View Dashboard
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

// Features Section
const Features = () => {
  const features = [
    { icon: <Sparkles className="w-6 h-6 text-primary" />, title: "AI Event Generator", desc: "Just enter your topic and budget. We generate schedules and required items." },
    { icon: <Bot className="w-6 h-6 text-secondary" />, title: "AI Copywriter", desc: "Instantly create catchy titles, descriptions, and social media posts." },
    { icon: <MapPin className="w-6 h-6 text-emerald-400" />, title: "Smart Venue Recommender", desc: "Find the best venues and caterers within your budget and location." },
    { icon: <Users className="w-6 h-6 text-amber-400" />, title: "24/7 AI Guest Chatbot", desc: "Answer guest FAQs automatically right from your event page." },
  ];

  return (
    <div className="py-24 px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Everything you need, <br/><span className="text-primary">supercharged by AI.</span></h2>
          <p className="text-text-secondary">Stop stressing over details. Let AI handle the heavy lifting.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -10 }}
              className="glass-card p-8 rounded-2xl hover:border-primary/50 transition-colors cursor-pointer group"
            >
              <div className="bg-surface p-4 rounded-xl inline-block mb-6 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main App component with Routing
const AppContent = () => {
  return (
    <div className="min-h-screen animated-bg font-sans selection:bg-primary selection:text-white">
      <Navbar />
      <Routes>
        <Route path="/" element={<><Hero /><Features /></>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create-event" element={<CreateEvent />} />
        <Route path="/explore" element={<Explore />} />
      </Routes>
    </div>
  );
}

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
