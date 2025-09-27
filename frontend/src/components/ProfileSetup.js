import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  MapPin, 
  FileText, 
  Heart, 
  ArrowRight, 
  ArrowLeft,
  Plus,
  X
} from 'lucide-react';
import { apiUtils } from '../utils/api';
import toast from 'react-hot-toast';

const ProfileSetup = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    age: user?.age || '',
    gender: user?.gender || '',
    intent: user?.intent || '',
    location: '',
    bio: '',
    interests: [],
    preferences: {
      age_range: [18, 100],
      distance: 50,
      intent: user?.intent || ''
    }
  });

  const [newInterest, setNewInterest] = useState('');

  const interestSuggestions = [
    'Travel', 'Music', 'Movies', 'Fitness', 'Cooking', 'Reading',
    'Photography', 'Dancing', 'Gaming', 'Sports', 'Art', 'Hiking',
    'Yoga', 'Technology', 'Fashion', 'Food', 'Animals', 'Nature',
    'Comedy', 'Adventure', 'Learning', 'Meditation', 'Family'
  ];

  useEffect(() => {
    loadCurrentProfile();
  }, []);

  const loadCurrentProfile = async () => {
    try {
      const response = await apiUtils.profile.get();
      const profile = response.data;
      setProfileData(prev => ({
        ...prev,
        ...profile,
        interests: profile.interests || [],
        preferences: profile.preferences || prev.preferences
      }));
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePreferenceChange = (key, value) => {
    setProfileData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: value
      }
    }));
  };

  const addInterest = (interest) => {
    if (interest && !profileData.interests.includes(interest)) {
      setProfileData(prev => ({
        ...prev,
        interests: [...prev.interests, interest]
      }));
      setNewInterest('');
    }
  };

  const removeInterest = (interest) => {
    setProfileData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await apiUtils.profile.update(profileData);
      updateUser(profileData);
      toast.success('Profile updated successfully! 🎉');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return profileData.name && profileData.age && profileData.gender && profileData.intent;
      case 2:
        return profileData.location && profileData.bio;
      case 3:
        return profileData.interests.length > 0;
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Basic Information</h2>
              <p className="text-gray-600">Let's start with the essentials</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                  placeholder="Enter your full name"
                  data-testid="profile-name-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age
                </label>
                <input
                  type="number"
                  name="age"
                  value={profileData.age}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Age"
                  min="18"
                  max="100"
                  data-testid="profile-age-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  name="gender"
                  value={profileData.gender}
                  onChange={handleInputChange}
                  className="input-field"
                  data-testid="profile-gender-select"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Looking For
              </label>
              <select
                name="intent"
                value={profileData.intent}
                onChange={handleInputChange}
                className="input-field"
                data-testid="profile-intent-select"
              >
                <option value="">Select Intent</option>
                <option value="dating">Dating & Relationships</option>
                <option value="matrimony">Marriage & Matrimony</option>
                <option value="both">Both Dating & Marriage</option>
              </select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">About You</h2>
              <p className="text-gray-600">Tell others about yourself</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="location"
                  value={profileData.location}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                  placeholder="e.g., New York, NY"
                  data-testid="profile-location-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <textarea
                  name="bio"
                  value={profileData.bio}
                  onChange={handleInputChange}
                  className="input-field pl-10 h-32 resize-none"
                  placeholder="Tell others about yourself, your interests, and what you're looking for..."
                  maxLength="500"
                  data-testid="profile-bio-input"
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {profileData.bio.length}/500 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Preferences
              </label>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-2">
                    Age Range: {profileData.preferences.age_range[0]} - {profileData.preferences.age_range[1]} years
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="18"
                      max="100"
                      value={profileData.preferences.age_range[0]}
                      onChange={(e) => handlePreferenceChange('age_range', [parseInt(e.target.value), profileData.preferences.age_range[1]])}
                      className="flex-1"
                      data-testid="age-range-min"
                    />
                    <input
                      type="range"
                      min="18"
                      max="100"
                      value={profileData.preferences.age_range[1]}
                      onChange={(e) => handlePreferenceChange('age_range', [profileData.preferences.age_range[0], parseInt(e.target.value)])}
                      className="flex-1"
                      data-testid="age-range-max"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-2">
                    Distance: {profileData.preferences.distance} km
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    value={profileData.preferences.distance}
                    onChange={(e) => handlePreferenceChange('distance', parseInt(e.target.value))}
                    className="w-full"
                    data-testid="distance-range"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Interests</h2>
              <p className="text-gray-600">Add your hobbies and interests</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Custom Interest
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  className="input-field flex-1"
                  placeholder="Type an interest..."
                  onKeyPress={(e) => e.key === 'Enter' && addInterest(newInterest)}
                  data-testid="custom-interest-input"
                />
                <button
                  onClick={() => addInterest(newInterest)}
                  className="btn-primary px-4"
                  data-testid="add-interest-btn"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Popular Interests
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {interestSuggestions.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => addInterest(interest)}
                    className={`p-3 rounded-xl text-sm font-medium transition-all ${
                      profileData.interests.includes(interest)
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    data-testid={`interest-${interest.toLowerCase()}`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            {profileData.interests.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Your Selected Interests ({profileData.interests.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {profileData.interests.map((interest) => (
                    <span
                      key={interest}
                      className="bg-primary-500 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2"
                      data-testid={`selected-interest-${interest.toLowerCase()}`}
                    >
                      {interest}
                      <button
                        onClick={() => removeInterest(interest)}
                        className="hover:bg-primary-600 rounded-full p-1 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">BuddyMatch</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
          <p className="text-gray-600">Step {currentStep} of {totalSteps}</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Form Content */}
        <div className="card p-8 mb-8">
          {renderStepContent()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="prev-step-btn"
          >
            <ArrowLeft className="w-5 h-5" />
            Previous
          </button>

          {currentStep === totalSteps ? (
            <button
              onClick={handleSubmit}
              disabled={!isStepValid() || loading}
              className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="complete-profile-btn"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  Complete Profile
                  <Heart className="w-5 h-5" />
                </>
              )}
            </button>
          ) : (
            <button
              onClick={nextStep}
              disabled={!isStepValid()}
              className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="next-step-btn"
            >
              Next
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Skip for now */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-gray-800 transition-colors"
            data-testid="skip-profile-btn"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetup;