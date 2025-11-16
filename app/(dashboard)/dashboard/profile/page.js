/**
 * Profile Page
 * 
 * Manage user profile and resume
 * 
 * ============================================
 * TODO: API INTEGRATION REQUIRED
 * ============================================
 * 
 * MOCK DATA (Lines 14-20):
 * - Replace hardcoded profile data with API call
 * - Fetch user data from: GET /api/users/[userId]
 * 
 * API ENDPOINTS NEEDED:
 * 1. GET /api/users/[userId] - Fetch user profile
 * 2. PUT /api/users/[userId] - Update profile
 * 3. POST /api/upload/avatar - Upload profile picture
 * 4. POST /api/upload/resume - Upload resume
 * 
 * DATABASE FIELDS:
 * - user.name, user.email, user.phone
 * - user.location, user.title, user.bio
 * - user.avatar_url, user.resume_url
 * 
 * IMPLEMENTATION STEPS:
 * 1. useEffect to fetch user from localStorage
 * 2. API call to load profile data
 * 3. Form validation before submit
 * 4. File upload handling with FormData
 * 5. Success/error toast notifications
 * ============================================
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import { User, Mail, Phone, MapPin, Briefcase, Upload } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import toast from 'react-hot-toast';
import { theme } from '@/utils/theme';

const defaultProfile = {
  name: '',
  email: '',
  phone: '',
  location: '',
  title: '',
  bio: '',
};

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(defaultProfile);
  const [resumeInfo, setResumeInfo] = useState(null);
  const [avatarInfo, setAvatarInfo] = useState(null);
  const avatarInputRef = useRef(null);
  const resumeInputRef = useRef(null);

  // Load profile & resume from in-memory storage (localStorage) for demo.
  // On first login, everything stays empty until the user fills and saves.
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) return;

      const user = JSON.parse(storedUser);

      // Try to load a saved profile specific to this user
      const storedProfile = localStorage.getItem(`profile_${user.id}`);
      const storedResume = localStorage.getItem(`profile_resume_${user.id}`);
      const storedAvatar = localStorage.getItem(`profile_avatar_${user.id}`);

      // Only hydrate fields if the user has previously saved their profile.
      // Otherwise keep everything empty so first-time users see blank inputs.
      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }

      if (storedResume) {
        setResumeInfo(JSON.parse(storedResume));
      }

      if (storedAvatar) {
        setAvatarInfo(JSON.parse(storedAvatar));
      }
    } catch (error) {
      console.error('Failed to load profile from localStorage:', error);
    }
  }, []);

  const handleResetDemo = () => {
    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        toast.error('No user found. Please sign in again.');
        return;
      }

      const user = JSON.parse(storedUser);

      localStorage.removeItem(`profile_${user.id}`);
      localStorage.removeItem(`profile_resume_${user.id}`);
      localStorage.removeItem(`profile_avatar_${user.id}`);

      setProfile(defaultProfile);
      setResumeInfo(null);
      setAvatarInfo(null);

      toast.success('Profile demo data cleared. Fields are now empty.');
    } catch (error) {
      console.error('Error clearing profile data:', error);
      toast.error('Failed to clear profile data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        toast.error('No user found. Please sign in again.');
        return;
      }

      const user = JSON.parse(storedUser);

      // For this demo, persist profile & resume only in browser storage
      localStorage.setItem(`profile_${user.id}`, JSON.stringify(profile));
      if (resumeInfo) {
        localStorage.setItem(`profile_resume_${user.id}`, JSON.stringify(resumeInfo));
      }
      if (avatarInfo) {
        localStorage.setItem(`profile_avatar_${user.id}`, JSON.stringify(avatarInfo));
      }

      // Simulate brief delay for nicer UX
      await new Promise((resolve) => setTimeout(resolve, 600));

      toast.success('Profile saved in browser (demo only).');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto px-4 lg:px-0">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
          Profile Settings
        </h1>
        <p className="text-gray-600 mt-2">Manage your personal information and preferences</p>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Picture */}
        <Card>
          <div className="p-6 flex items-center gap-6">
            <div className="w-24 h-24 rounded-full flex items-center justify-center overflow-hidden"
                 style={{ background: theme.getAccentGradient(135) }}>
              {avatarInfo?.dataUrl ? (
                <img
                  src={avatarInfo.dataUrl}
                  alt={avatarInfo.name || 'Profile picture'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-white" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-3">Profile Picture</h2>
              <Button
                type="button"
                variant="primary"
                icon={<Upload className="w-4 h-4" />}
                onClick={() => avatarInputRef.current?.click()}
              >
                Upload Photo
              </Button>
              <p className="text-sm text-gray-500 mt-2">JPG, PNG or GIF. Max 2MB.</p>

              {/* Hidden avatar input – images only */}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  if (!file.type.startsWith('image/')) {
                    toast.error('Please select an image file (JPG, PNG, GIF).');
                    return;
                  }

                  const maxBytes = 2 * 1024 * 1024; // 2MB
                  if (file.size > maxBytes) {
                    toast.error('Image is too large. Maximum size is 2MB.');
                    return;
                  }

                  const reader = new FileReader();
                  reader.onload = () => {
                    const info = {
                      name: file.name,
                      sizeKb: Math.round(file.size / 1024),
                      type: file.type,
                      dataUrl: reader.result,
                    };
                    setAvatarInfo(info);
                    toast.success('Profile picture selected (stored in browser only).');
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </div>
          </div>
        </Card>

        {/* Personal Information */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                icon={<User className="w-5 h-5" />}
                required
              />

              <Input
                label="Email Address"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                icon={<Mail className="w-5 h-5" />}
                required
              />

              <Input
                label="Phone Number"
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                icon={<Phone className="w-5 h-5" />}
              />

              <Input
                label="Location"
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                icon={<MapPin className="w-5 h-5" />}
              />

              <div className="md:col-span-2">
                <Input
                  label="Professional Title"
                  type="text"
                  value={profile.title}
                  onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                  icon={<Briefcase className="w-5 h-5" />}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Resume Upload (in-memory only, no real upload) */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Resume</h2>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer"
              onClick={() => resumeInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              {resumeInfo ? (
                <>
                  <p className="text-gray-800 font-medium mb-1">{resumeInfo.name}</p>
                  <p className="text-sm text-gray-500 mb-2">
                    {(resumeInfo.sizeKb || 0).toLocaleString()} KB • {resumeInfo.type || 'File'}
                  </p>
                  <p className="text-xs text-gray-400">
                    Stored only in this browser for demo purposes (not uploaded).
                  </p>
                </>
              ) : (
                <>
                  <p className="text-gray-600 mb-2">
                    <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-sm text-gray-500">PDF, DOC, DOCX (max. 5MB)</p>
                </>
              )}

              {/* Hidden file input – used only to capture basic file info */}
              <input
                ref={resumeInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  const info = {
                    name: file.name,
                    sizeKb: Math.round(file.size / 1024),
                    type: file.type || 'Document',
                  };
                  setResumeInfo(info);
                  toast.success('Resume selected (stored in browser only).');
                }}
              />
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="secondary"
            onClick={handleResetDemo}
          >
            Reset Demo Data
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => window.history.back()}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
