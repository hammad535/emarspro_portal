// src/components/Navbar/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Menu as MenuIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getProfile } from '../../services/profileService';

export default function Navbar({ onToggleSidebar }) {
  const nav = useNavigate();
  const [profile, setProfile] = useState({
    avatar_url: null,
    name: 'User',
    role: 'User'
  });

  useEffect(() => {
    getProfile()
      .then(data => {
        setProfile({
          avatar_url: data.avatar_url,
          name: data.name,
          role: data.role
        });
      })
      .catch(err => {
        console.error('Failed to load profile in navbar', err);
      });
  }, []);

  return (
    <header className="flex items-center justify-between bg-white border-b border-gray-200 px-6 h-16">
      {/* Sidebar toggle */}
      <button
        onClick={onToggleSidebar}
        className="text-gray-600 hover:text-gray-800 focus:outline-none"
      >
        <MenuIcon size={24} />
      </button>

      {/* Spacer */}
      <div />

      {/* Profile button */}
      <button
        onClick={() => nav('/profile')}
        className="flex items-center space-x-3 focus:outline-none"
      >
        <img
          src={profile.avatar_url || 'https://icons.veryicon.com/png/o/miscellaneous/standard/avatar-15.png'}
          alt={`${profile.name} Avatar`}
          className="w-10 h-10 rounded-full object-cover border"
        />
        <div className="text-sm text-left">
          <div className="font-medium text-gray-800">{profile.name}</div>
          <div className="text-gray-500">{profile.role}</div>
        </div>
      </button>
    </header>
  );
}
