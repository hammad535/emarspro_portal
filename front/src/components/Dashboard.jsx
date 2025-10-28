import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Dashboard.css';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFileAlt,
  faBook,
  faCalendarAlt,
  faTasks,
  faChalkboardTeacher,
  faBullhorn,
  faSignOutAlt,
} from '@fortawesome/free-solid-svg-icons';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [newEvents, setNewEvents] = useState([]);
  const [showEventBanner, setShowEventBanner] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      navigate('/');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    // ✅ 1. Fetch new events
    fetch(`http://localhost:5000/api/events/new?userId=${parsedUser.id}`, {
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setNewEvents(data);
          setShowEventBanner(true);
        }

        // ✅ 2. Update last_login AFTER fetching events
        return fetch(`http://localhost:5000/api/auth/users/${parsedUser.id}/login-time`, {
          method: 'PUT',
        });
      })
      .catch((err) => console.error('Error fetching new events or updating login time:', err));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const cards = [
    { title: 'Forms', icon: faFileAlt, color: 'primary', route: '/forms' },
    { title: 'Policies & SOPs', icon: faBook, color: 'success' },
    { title: 'Calendar & Events', icon: faCalendarAlt, color: 'info' },
    { title: 'Projects / Inbox', icon: faTasks, color: 'warning' },
    { title: 'Trainings', icon: faChalkboardTeacher, color: 'danger' },
    { title: 'Announcements', icon: faBullhorn, color: 'secondary' },
  ];

  return (
    <div className="dashboard-container container-fluid">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center py-3">
        <div>
          <button className="nav-btn me-2">Home</button>
          <button className="nav-btn">Help</button>
        </div>
        <div>
          <span className="me-3 fw-semibold">{user?.fullName}</span>
          <button className="btn btn-outline-danger" onClick={handleLogout}>
            <FontAwesomeIcon icon={faSignOutAlt} /> Logout
          </button>
        </div>
      </div>

      

      {newEvents.length > 0 && showEventBanner && (
  <div>
    {newEvents.map((event) => (
      <div
        key={event.id}
        className="alert alert-info alert-dismissible fade show"
        role="alert"
      >
        📅 <strong>New Event:</strong> {event.title} is coming up on{' '}
        {new Date(event.event_datetime).toLocaleString()}
        <button
          type="button"
          className="btn-close"
          aria-label="Close"
          onClick={() => setShowEventBanner(false)}
        ></button>
      </div>
    ))}
  </div>
)}





      {/* Static Announcement Banner */}
      <div className="announcement-banner mb-4">
        <p className="mb-0">
          📢 <strong>Announcement:</strong> New HR Policies have been published!
        </p>
      </div>

      {/* User Info */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <p><strong>Name:</strong> {user?.fullName}</p>
          <p><strong>Role:</strong> HR Manager</p>
          <p><strong>Last Login:</strong> {user?.last_login ? new Date(user.last_login).toLocaleString() : 'N/A'}</p>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div className="row">
        {cards.map((card, idx) => (
          <div className="col-md-4 mb-4" key={idx}>
            <div
              className={`card text-white bg-${card.color} h-100 shadow`}
              style={{ cursor: card.route ? 'pointer' : 'default' }}
              onClick={() => {
                if (card.route) {
                  navigate(card.route);
                }
              }}
            >
              <div className="card-body d-flex align-items-center justify-content-center text-center">
                <div>
                  <FontAwesomeIcon icon={card.icon} size="2x" className="mb-3" />
                  <h5 className="card-title">{card.title}</h5>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
