import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles, Upload, Calendar, Clock, MapPin, Tag, ArrowLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const CreateEvent = () => {
  const navigate = useNavigate();

  // Check login on load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('0');
  const [bannerUrl, setBannerUrl] = useState('');

  // AI Generated fields
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [schedule, setSchedule] = useState([]);
  const [budgetBreakdown, setBudgetBreakdown] = useState([]);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAIGenerate = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiGenerating(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/ai/plan-event', { prompt: aiPrompt });
      const { suggestedDescription, schedule: genSchedule, budgetBreakdown: genBudget } = res.data;
      
      setDescription(suggestedDescription || '');
      setSchedule(genSchedule || []);
      setBudgetBreakdown(genBudget || []);

      // Auto-populate a relevant banner image if title is empty
      if (!title) {
        setBannerUrl(`https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=60&sig=${Math.floor(Math.random() * 1000)}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'AI generation failed');
    } finally {
      setAiGenerating(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!title || !description || !date || !time || !location) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setError('You must be logged in to publish an event.');
      setLoading(false);
      return;
    }

    const eventPayload = {
      title,
      description,
      date,
      time,
      location,
      price: Number(price),
      bannerUrl: bannerUrl || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=60',
      schedule,
      budgetBreakdown
    };

    try {
      await axios.post('http://localhost:5000/api/events', eventPayload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setSuccess('Event published successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to publish event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-12 relative z-10">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex items-center gap-4 mb-6">
          <Link to="/dashboard" className="text-text-secondary hover:text-white transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white animate-fade-in">Create New Event</h1>
            <p className="text-text-secondary">Fill in the details manually, or let AI do the heavy lifting.</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 p-4 rounded-xl mb-6 text-sm">
            {success}
          </div>
        )}

        {/* AI Generator Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-2xl mb-8 border border-primary/30 relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
          
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Bot className="w-5 h-5 text-primary animate-pulse" />
                <h3 className="text-lg font-bold text-white">AI Event Planner (Smart Plan)</h3>
              </div>
              <p className="text-sm text-text-secondary mb-4">
                Describe your event and budget. AI will auto-fill the schedule, generate a budget breakdown, and write a catchy description.
              </p>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder='e.g., "Tech Hackathon for 100 people in Rs. 50,000"' 
                  className="flex-1 px-4 py-2.5 bg-surface/80 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary outline-none text-white text-sm"
                />
                <button 
                  onClick={handleAIGenerate}
                  disabled={aiGenerating}
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-primary/20 disabled:opacity-70 cursor-pointer"
                >
                  {aiGenerating ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                      <Sparkles className="w-4 h-4" />
                    </motion.div>
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {aiGenerating ? 'Generating...' : 'Generate'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Standard Form */}
        <form onSubmit={handlePublish} className="glass-card p-6 md:p-8 rounded-2xl space-y-6">
          <h3 className="text-xl font-bold text-white mb-4 border-b border-white/10 pb-4">Event Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-secondary mb-1">Event Title *</label>
              <input 
                type="text" 
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-surface/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary text-white outline-none" 
                placeholder="Catchy Event Name" 
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-secondary mb-1">
                Description *
              </label>
              <textarea 
                rows="4" 
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-surface/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary text-white outline-none resize-none" 
                placeholder="What's this event about?"
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Date *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-text-secondary" />
                <input 
                  type="date" 
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary text-white outline-none [color-scheme:dark]" 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Time *</label>
              <div className="relative">
                <Clock className="absolute left-3 top-3.5 w-5 h-5 text-text-secondary" />
                <input 
                  type="time" 
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary text-white outline-none [color-scheme:dark]" 
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-secondary mb-1">Venue / Location *</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-text-secondary" />
                <input 
                  type="text" 
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary text-white outline-none" 
                  placeholder="Physical address or Online Link" 
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-secondary mb-1">Ticket Price (₹)</label>
              <div className="relative">
                <Tag className="absolute left-3 top-3.5 w-5 h-5 text-text-secondary" />
                <input 
                  type="number" 
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary text-white outline-none" 
                  placeholder="e.g. 500 (Leave 0 for Free)" 
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-secondary mb-1">Event Banner Image URL (Optional)</label>
              <input 
                type="text" 
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                className="w-full px-4 py-3 bg-surface/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary text-white outline-none mb-2" 
                placeholder="https://example.com/banner.png" 
              />
              {bannerUrl && (
                <div className="mt-2 rounded-xl overflow-hidden max-h-48 border border-white/10">
                  <img src={bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" onError={() => setError('Invalid image URL')} />
                </div>
              )}
            </div>
          </div>

          {/* AI Preview Section */}
          {(schedule.length > 0 || budgetBreakdown.length > 0) && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="border-t border-white/10 pt-6 space-y-6"
            >
              <h4 className="text-lg font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" /> AI Generated Agenda & Budget Preview
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Schedule */}
                {schedule.length > 0 && (
                  <div className="bg-surface/30 p-5 rounded-xl border border-white/5">
                    <h5 className="font-bold text-white mb-3 text-sm tracking-wider uppercase text-primary">Schedule / Timeline</h5>
                    <div className="space-y-3">
                      {schedule.map((item, idx) => (
                        <div key={idx} className="flex gap-3 text-sm">
                          <span className="text-secondary font-semibold min-w-[70px]">{item.time}</span>
                          <span className="text-text-secondary">{item.activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Budget */}
                {budgetBreakdown.length > 0 && (
                  <div className="bg-surface/30 p-5 rounded-xl border border-white/5">
                    <h5 className="font-bold text-white mb-3 text-sm tracking-wider uppercase text-secondary">Estimated Budget Breakdown</h5>
                    <div className="space-y-2">
                      {budgetBreakdown.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-text-secondary">{item.item}</span>
                          <span className="text-white font-semibold">₹ {item.estimatedCost.toLocaleString()}</span>
                        </div>
                      ))}
                      <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-bold text-white">
                        <span>Total Estimated Budget</span>
                        <span>₹ {budgetBreakdown.reduce((acc, curr) => acc + curr.estimatedCost, 0).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          <div className="mt-8 flex justify-end gap-4 pt-6 border-t border-white/10">
            <button 
              type="button" 
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-xl font-medium text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/30 cursor-pointer disabled:opacity-75"
            >
              {loading ? 'Publishing...' : 'Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
