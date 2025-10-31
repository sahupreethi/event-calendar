import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './app.css';

function App() {
  const [date, setDate] = useState(new Date());
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [events, setEvents] = useState([]);
  const [newEvent, setNewEvent] = useState({ title: '', date: '', time: '' });
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('events')) || [];
    setEvents(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    if (Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      events.forEach((event) => {
        if (!event.time || !event.date) return;

        const eventDateTime = new Date(event.date);
        const [hours, minutes] = event.time.split(':');
        eventDateTime.setHours(hours, minutes, 0, 0);

        const diff = eventDateTime - now;
        if (diff > 0 && diff <= 15 * 60 * 1000) {
          if (Notification.permission === 'granted') {
            new Notification('⏰ Upcoming Event', {
              body: `${event.title} starts at ${event.time}`,
            });
          }
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [events]);

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.date || !eventTime)
      return alert('Please enter title, date, and time!');

    const eventToAdd = { ...newEvent, time: eventTime };
    setEvents([...events, eventToAdd]);
    setNewEvent({ title: '', date: '', time: '' });
    setEventTime('');
  };

  const handleDeleteEvent = (index) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const daysLeft = (date) => {
    const diff = Math.ceil(
      (new Date(date) - new Date()) / (1000 * 60 * 60 * 24)
    );
    if (diff < 0) return '⏳ Past Event';
    if (diff === 0) return '🎉 Today!';
    return `🕒 ${diff} day${diff > 1 ? 's' : ''} left`;
  };

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      <header className="header">
        <h1>Event Calendar</h1>
        <p>Organize your upcoming days beautifully</p>
        <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? '🌞 Light Mode' : '🌙 Dark Mode'}
        </button>
      </header>

      <div className="form">
        <input
          type="text"
          placeholder="Enter event title"
          value={newEvent.title}
          onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
        />
        <input
          type="time"
          value={eventTime}
          onChange={(e) => setEventTime(e.target.value)}
        />
        <input
          type="date"
          value={newEvent.date}
          onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
        />
        <button onClick={handleAddEvent}>+ Add Event</button>
      </div>

      <div className="event-list">
        {events.length === 0 ? (
          <p className="empty-text">No events yet — add one above!</p>
        ) : (
          <div className="cards">
            {events.map((event, index) => (
              <motion.div
                key={index}
                className="card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div className="card-date">
                  {new Date(event.date).toDateString()}
                </div>
                <div className="card-body">
                  <h2>{event.title}</h2>
                  <p className="event-time">⏰ {event.time}</p>
                  <p className="countdown">{daysLeft(event.date)}</p>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteEvent(index)}
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <footer className="footer"></footer>
    </div>
  );
}

export default App;
