// src/components/Profile/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import EditProfileModal from './EditProfileModal';
import { getProfile, updateProfile } from '../../services/profileService';
import {
  Mail as MailIcon,
  Phone as PhoneIcon,
  Briefcase as DeptIcon,
  User as RoleIcon,
  Hash as PositionIcon,
  User as NameIcon
} from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const data = await getProfile();
      setProfile(data);
    } catch (e) {
      console.error('Failed to load profile', e);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(updated) {
    await updateProfile(updated);
    setShowModal(false);
    load();
  }

  if (loading) {
    return <p className="p-6 text-center text-gray-600">Loading profile…</p>;
  }

  const missing = <span className="italic text-gray-400">Not set</span>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Edit Profile
        </button>
      </div>

      {/* Top Card: Avatar, Name & Role */}
      <div className="bg-white shadow rounded-lg p-6 flex items-center space-x-6">
        <img
          src={profile.avatar_url || '/avatar.png'}
          alt="Avatar"
          className="w-28 h-28 rounded-full object-cover border-2 border-gray-200"
        />
        <div>
          <h2 className="text-2xl font-semibold flex items-center space-x-2">
            <NameIcon size={24} className="text-gray-500" />
            <span>{profile.name}</span>
          </h2>
          <p className="mt-1 flex items-center space-x-2 text-gray-500">
            <RoleIcon size={20} className="text-gray-400" />
            <span>{profile.role}</span>
          </p>
        </div>
      </div>

      {/* Personal & Contact Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
          <ul className="space-y-4">
            <li className="flex items-center space-x-3">
              <MailIcon size={20} className="text-gray-400" />
              <span>{profile.email}</span>
            </li>
            <li className="flex items-center space-x-3">
              <PhoneIcon size={20} className="text-gray-400" />
              <span>{profile.phone || missing}</span>
            </li>
          </ul>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Work Details</h3>
          <ul className="space-y-4">
            <li className="flex items-center space-x-3">
              <DeptIcon size={20} className="text-gray-400" />
              <span>{profile.department || missing}</span>
            </li>
            <li className="flex items-center space-x-3">
              <PositionIcon size={20} className="text-gray-400" />
              <span>{profile.position || missing}</span>
            </li>
          </ul>
        </div>
      </div>

      {showModal && (
        <EditProfileModal
          initial={profile}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
