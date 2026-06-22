import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, MapPin, Tag, X, Clock, Users, ArrowRight, Ticket } from 'lucide-react';
import axios from 'axios';

const EventCard = ({ event, onClick }) => {
  const eventDate = event.date ? new Date(event.date) : null;
  const day = eventDate ? eventDate.getDate() : '--';
  const month = eventDate ? eventDate.toLocaleString('default', { month: 'short' }) : '---';
  const year = eventDate ? eventDate.getFullYear() : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      onClick={() => onClick(event)}
      className="glass-card rounded-2xl overflow-hidden cursor-pointer group border border-white/5 hover:border-primary/40 transition-all duration-300"
    >
      {/* Banner */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={event.bannerUrl || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=60'}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />

        {/* Date Badge */}
        <div className="absolute top-3 left-3 bg-primary/90 backdrop-blur-sm text-white px-3 py-2 rounded-xl text-center min-w-[52px] shadow-lg">
          <div className="text-xl font-extrabold leading-none">{day}</div>
          <div className="text-[10px] uppercase font-semibold tracking-widest">{month}</div>
        </div>

        {/* Price Badge */}
        <div className="absolute top-3 right-3 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-bold shadow-lg"
          style={{ background: event.price === 0 ? 'rgba(16,185,129,0.85)' : 'rgba(99,102,241,0.85)', color: 'white' }}
        >
          {event.price === 0 ? 'Free' : `₹${event.price}`}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {event.title}
        </h3>
        <p className="text-text-secondary text-sm line-clamp-2 mb-4 leading-relaxed">
          {event.description}
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-text-secondary text-xs">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-text-secondary text-xs">
            <Clock className="w-3.5 h-3.5 text-secondary shrink-0" />
            <span>{event.time ? `${event.time} — ${day} ${month} ${year}` : 'TBD'}</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <Ticket className="w-3.5 h-3.5 text-amber-400" />
            <span>{event.schedule?.length > 0 ? `${event.schedule.length} activities` : 'General admission'}</span>
          </div>
          <span className="text-primary text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
            View Details <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </motion.div>
  );
};

const EventModal = ({ event, onClose }) => {
  if (!event) return null;

  const eventDate = event.date ? new Date(event.date) : null;
  const formattedDate = eventDate
    ? eventDate.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : 'TBD';

  const totalBudget = event.budgetBreakdown
    ? event.budgetBreakdown.reduce((acc, b) => acc + (b.estimatedCost || 0), 0)
    : 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backdropFilter: 'blur(12px)', background: 'rgba(0,0,0,0.7)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 40 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-card rounded-2xl border border-white/10 shadow-2xl"
        >
          {/* Modal Header / Banner */}
          <div className="relative h-56">
            <img
              src={event.bannerUrl || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=60'}
              alt={event.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="absolute bottom-4 left-6">
              <div className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-2"
                style={{ background: event.price === 0 ? 'rgba(16,185,129,0.85)' : 'rgba(99,102,241,0.85)', color: 'white' }}
              >
                {event.price === 0 ? '🎟️ Free Entry' : `🎟️ ₹${event.price} per ticket`}
              </div>
              <h2 className="text-2xl font-extrabold text-white drop-shadow">{event.title}</h2>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-6">
            {/* Meta Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 bg-surface/40 p-3 rounded-xl border border-white/5">
                <Calendar className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-text-secondary uppercase tracking-wider font-semibold mb-0.5">Date & Time</p>
                  <p className="text-white text-sm font-medium">{formattedDate}</p>
                  <p className="text-text-secondary text-xs">{event.time || 'Time TBD'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-surface/40 p-3 rounded-xl border border-white/5">
                <MapPin className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-text-secondary uppercase tracking-wider font-semibold mb-0.5">Venue</p>
                  <p className="text-white text-sm font-medium">{event.location}</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-2">About this Event</h4>
              <p className="text-text-secondary text-sm leading-relaxed">{event.description}</p>
            </div>

            {/* Schedule */}
            {event.schedule && event.schedule.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-3">Event Schedule</h4>
                <div className="space-y-2 relative pl-4 border-l-2 border-primary/30">
                  {event.schedule.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex gap-4 items-start relative"
                    >
                      <div className="absolute -left-[21px] top-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                      <span className="text-primary font-bold text-sm min-w-[70px] shrink-0">{item.time}</span>
                      <span className="text-text-secondary text-sm">{item.activity}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Budget Breakdown */}
            {event.budgetBreakdown && event.budgetBreakdown.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-3">Budget Overview</h4>
                <div className="bg-surface/30 rounded-xl border border-white/5 divide-y divide-white/5">
                  {event.budgetBreakdown.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between px-4 py-3">
                      <span className="text-text-secondary text-sm">{item.item}</span>
                      <span className="text-white font-semibold text-sm">₹{(item.estimatedCost || 0).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between px-4 py-3 bg-primary/10">
                    <span className="text-white font-bold text-sm">Total Estimated Budget</span>
                    <span className="text-primary font-extrabold text-sm">₹{totalBudget.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Organizer */}
            {event.organizer && typeof event.organizer === 'object' && (
              <div className="flex items-center gap-3 bg-surface/40 p-4 rounded-xl border border-white/5">
                <img
                  src={event.organizer.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces'}
                  alt={event.organizer.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-primary/30"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces'; }}
                />
                <div>
                  <p className="text-xs text-text-secondary uppercase tracking-wider font-semibold mb-0.5">Organized by</p>
                  <p className="text-white font-semibold text-sm">{event.organizer.name}</p>
                </div>
              </div>
            )}

            {/* CTA */}
            <button className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 cursor-pointer">
              {event.price === 0 ? 'Register for Free' : `Get Tickets — ₹${event.price}`}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const Explore = () => {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/events');
        setEvents(res.data);
      } catch (err) {
        console.error('Failed to fetch events:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    const term = searchTerm.toLowerCase();
    return (
      event.title?.toLowerCase().includes(term) ||
      event.description?.toLowerCase().includes(term) ||
      event.location?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="min-h-screen pt-24 px-6 pb-16 relative z-10">
      {/* Background blobs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[100px] mix-blend-screen pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-primary/30 text-primary mb-6">
            <Users className="w-4 h-4" />
            <span className="text-sm font-medium">{loading ? 'Loading events...' : `${events.length} Events Live`}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 mb-4 leading-tight">
            Explore Events
          </h1>
          <p className="text-text-secondary text-lg max-w-xl mx-auto">
            Discover amazing tech conferences, workshops, hackathons and more — all in one place.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-2xl mx-auto mb-12"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
            <input
              type="text"
              placeholder="Search by title, description or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-12 py-4 bg-surface/50 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent text-white placeholder-text-secondary/50 outline-none transition-all text-base backdrop-blur-sm"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          {searchTerm && (
            <p className="text-center text-text-secondary text-sm mt-3">
              Found <span className="text-primary font-bold">{filteredEvents.length}</span> result{filteredEvents.length !== 1 ? 's' : ''} for "<span className="text-white">{searchTerm}</span>"
            </p>
          )}
        </motion.div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden animate-pulse">
                <div className="h-44 bg-white/5" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-white/5 rounded-full w-3/4" />
                  <div className="h-3 bg-white/5 rounded-full" />
                  <div className="h-3 bg-white/5 rounded-full w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <div className="text-6xl mb-6">🔍</div>
            <h3 className="text-2xl font-bold text-white mb-3">No Events Found</h3>
            <p className="text-text-secondary mb-6">
              {searchTerm ? `No events match "${searchTerm}". Try a different search.` : 'No events have been created yet.'}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-medium transition-all cursor-pointer"
              >
                Clear Search
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredEvents.map((event, idx) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <EventCard event={event} onClick={setSelectedEvent} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
};

export default Explore;
