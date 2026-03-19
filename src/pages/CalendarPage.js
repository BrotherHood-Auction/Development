import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import '../styles/superadmin/CalendarPage.css';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const eventColors = ['#5D87FF', '#13C296', '#FA5C7C', '#7C3AED', '#FFAB00'];

const initialEvents = {
  '2026-3-14': [{ id: 1, title: 'Team Meeting', color: '#5D87FF' }],
  '2026-3-18': [{ id: 2, title: 'Client Call', color: '#13C296' }],
  '2026-3-22': [{ id: 3, title: 'Product Launch', color: '#FA5C7C' }],
  '2026-3-25': [{ id: 4, title: 'Review Session', color: '#7C3AED' }],
};

const CalendarPage = () => {
  const today = new Date();
  const [current, setCurrent] = useState({ month: today.getMonth(), year: today.getFullYear() });
  const [events, setEvents] = useState(initialEvents);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [newEvent, setNewEvent] = useState('');
  const [selectedColor, setSelectedColor] = useState(eventColors[0]);

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDay = (month, year) => new Date(year, month, 1).getDay();

  const prevMonth = () => {
    setCurrent(prev => {
      if (prev.month === 0) return { month: 11, year: prev.year - 1 };
      return { month: prev.month - 1, year: prev.year };
    });
  };

  const nextMonth = () => {
    setCurrent(prev => {
      if (prev.month === 11) return { month: 0, year: prev.year + 1 };
      return { month: prev.month + 1, year: prev.year };
    });
  };

  const handleDayClick = (day) => {
    setSelectedDate(`${current.year}-${current.month + 1}-${day}`);
    setShowModal(true);
    setNewEvent('');
  };

  const handleAddEvent = () => {
    if (!newEvent.trim()) return;
    const key = selectedDate;
    setEvents(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), { id: Date.now(), title: newEvent, color: selectedColor }]
    }));
    setNewEvent('');
    setShowModal(false);
  };

  const handleDeleteEvent = (dateKey, id) => {
    setEvents(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].filter(e => e.id !== id)
    }));
  };

  const daysInMonth = getDaysInMonth(current.month, current.year);
  const firstDay = getFirstDay(current.month, current.year);
  const cells = Array(firstDay).fill(null).concat(Array.from({ length: daysInMonth }, (_, i) => i + 1));

  const isToday = (day) =>
    day === today.getDate() &&
    current.month === today.getMonth() &&
    current.year === today.getFullYear();

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <div>
          <h2 className="calendar-title">Calendar</h2>
          <p className="calendar-subtitle">Manage your schedule</p>
        </div>
        <button className="add-event-btn" onClick={() => { setSelectedDate(`${current.year}-${current.month + 1}-${today.getDate()}`); setShowModal(true); }}>
          <Plus size={16} /> Add Event
        </button>
      </div>

      <div className="calendar-card">
        {/* Month navigation */}
        <div className="calendar-nav">
          <button className="nav-btn" onClick={prevMonth}><ChevronLeft size={18} /></button>
          <h3 className="calendar-month">{MONTHS[current.month]} {current.year}</h3>
          <button className="nav-btn" onClick={nextMonth}><ChevronRight size={18} /></button>
        </div>

        {/* Day headers */}
        <div className="calendar-grid">
          {DAYS.map(d => (
            <div key={d} className="calendar-day-header">{d}</div>
          ))}

          {/* Day cells */}
          {cells.map((day, i) => {
            const key = day ? `${current.year}-${current.month + 1}-${day}` : null;
            const dayEvents = key ? (events[key] || []) : [];
            return (
              <div
                key={i}
                className={`calendar-cell ${!day ? 'empty' : ''} ${isToday(day) ? 'today' : ''}`}
                onClick={() => day && handleDayClick(day)}
              >
                {day && (
                  <>
                    <span className="day-number">{day}</span>
                    <div className="day-events">
                      {dayEvents.map(ev => (
                        <div key={ev.id} className="event-pill" style={{ background: ev.color }}>
                          <span>{ev.title}</span>
                          <button onClick={e => { e.stopPropagation(); handleDeleteEvent(key, ev.id); }}>
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Event Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Event</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <p className="modal-date">{selectedDate}</p>
            <input
              type="text"
              placeholder="Event title..."
              value={newEvent}
              onChange={e => setNewEvent(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddEvent()}
              className="modal-input"
              autoFocus
            />
            <div className="color-picker">
              {eventColors.map(c => (
                <button
                  key={c}
                  className={`color-dot ${selectedColor === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setSelectedColor(c)}
                />
              ))}
            </div>
            <button className="modal-add-btn" onClick={handleAddEvent}>
              <Plus size={15} /> Add Event
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
