import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Ticket, Users, TrendingUp, Calendar as CalendarIcon, MoreVertical } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const data = [
  { name: 'Jan', revenue: 4000, tickets: 240 },
  { name: 'Feb', revenue: 3000, tickets: 139 },
  { name: 'Mar', revenue: 2000, tickets: 980 },
  { name: 'Apr', revenue: 2780, tickets: 390 },
  { name: 'May', revenue: 1890, tickets: 480 },
  { name: 'Jun', revenue: 2390, tickets: 380 },
  { name: 'Jul', revenue: 3490, tickets: 430 },
];

const StatCard = ({ icon: Icon, title, value, trend, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="glass-card p-6 rounded-2xl"
  >
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-surface rounded-xl">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <span className={`text-sm font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'} flex items-center`}>
        {trend >= 0 ? '+' : ''}{trend}% <TrendingUp className="w-4 h-4 ml-1" />
      </span>
    </div>
    <h3 className="text-text-secondary text-sm font-medium mb-1">{title}</h3>
    <p className="text-3xl font-bold text-white">{value}</p>
  </motion.div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchEvents = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/events');
        setEvents(res.data);
      } catch (err) {
        console.error('Error fetching events:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [navigate]);

  const getEventDateInfo = (dateString) => {
    if (!dateString) return { day: '--', month: '---' };
    const d = new Date(dateString);
    const day = d.getDate();
    const month = d.toLocaleString('default', { month: 'short' });
    return { day, month };
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-12 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Organizer Dashboard</h1>
            <p className="text-text-secondary">Welcome back! Here's what's happening with your events.</p>
          </div>
          <Link to="/create-event" className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg shadow-primary/20 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5" /> New Event
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={Ticket} title="Total Tickets Sold" value="1,248" trend={12.5} delay={0.1} />
          <StatCard icon={TrendingUp} title="Total Revenue" value="₹ 45,230" trend={8.2} delay={0.2} />
          <StatCard icon={Users} title="Profile Views" value="48.2k" trend={-2.4} delay={0.3} />
          <StatCard icon={CalendarIcon} title="Active Events" value={loading ? "..." : events.length.toString()} trend={0} delay={0.4} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="lg:col-span-2 glass-card p-6 rounded-2xl"
          >
            <h3 className="text-lg font-bold text-white mb-6">Revenue & Ticket Sales Overview</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Recent Events List */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="glass-card p-6 rounded-2xl flex flex-col"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Your Events</h3>
              <button className="text-sm text-primary hover:text-white transition-colors">View All</button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
              {loading ? (
                <div className="text-text-secondary text-sm text-center py-8">Loading events...</div>
              ) : events.length === 0 ? (
                <div className="text-text-secondary text-sm text-center py-8">No events found.</div>
              ) : (
                events.map((event) => {
                  const { day, month } = getEventDateInfo(event.date);
                  return (
                    <div key={event._id} className="bg-surface/50 p-4 rounded-xl border border-white/5 flex items-center justify-between group hover:bg-surface transition-colors cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-primary/20 flex flex-col items-center justify-center text-primary font-bold">
                          <span>{day}</span>
                          <span className="text-[10px] block -mt-1 font-normal uppercase">{month}</span>
                        </div>
                        <div>
                          <h4 className="text-white font-medium line-clamp-1">{event.title}</h4>
                          <p className="text-xs text-text-secondary">
                            {event.price === 0 ? 'Free' : `₹ ${event.price}`} • {event.location}
                          </p>
                        </div>
                      </div>
                      <button className="text-text-secondary hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
            <Link to="/create-event" className="mt-4 w-full glass py-3 rounded-xl border border-white/10 text-center text-sm font-medium hover:bg-white/5 transition-colors text-white block">
              + Create New Event
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
