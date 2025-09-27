import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Heart, 
  Users, 
  MessageCircle, 
  Settings, 
  Search,
  Star,
  TrendingUp,
  Award,
  Bot
} from 'lucide-react';
import { apiUtils } from '../utils/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    totalMatches: 0,
    newMessages: 0,
    profileViews: 0
  });
  const [recentMatches, setRecentMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load matches
      const matchesResponse = await apiUtils.matches.getMyMatches();
      setRecentMatches(matchesResponse.data.matches.slice(0, 3)); // Show latest 3
      setStats(prev => ({
        ...prev,
        totalMatches: matchesResponse.data.matches.length
      }));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getIntentBadgeClass = (intent) => {
    switch (intent) {
      case 'dating':
        return 'intent-dating px-3 py-1 rounded-full text-sm font-medium';
      case 'matrimony':
        return 'intent-matrimony px-3 py-1 rounded-full text-sm font-medium';
      case 'both':
        return 'intent-both px-3 py-1 rounded-full text-sm font-medium';
      default:
        return 'bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm font-medium';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold gradient-text">BuddyMatch</span>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-gray-700 font-medium hidden sm:block">
                Welcome, {user?.name}!
              </span>
              <div className={getIntentBadgeClass(user?.intent)}>
                {user?.intent === 'both' ? 'Dating & Matrimony' : 
                 user?.intent === 'dating' ? 'Dating' : 'Matrimony'}
              </div>
              <button
                onClick={() => navigate('/profile-setup')}
                className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
                data-testid="settings-btn"
              >
                <Settings className="w-6 h-6" />
              </button>
              <button
                onClick={handleLogout}
                className="btn-secondary"
                data-testid="logout-btn"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Welcome Back, {user?.name}! 👋
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Ready to discover amazing people and make meaningful connections?
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.totalMatches}</h3>
            <p className="text-gray-600">Total Matches</p>
          </div>

          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.newMessages}</h3>
            <p className="text-gray-600">New Messages</p>
          </div>

          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.profileViews}</h3>
            <p className="text-gray-600">Profile Views</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <button
            onClick={() => navigate('/discover')}
            className="card p-6 text-center hover:scale-105 transition-all duration-300 group"
            data-testid="discover-matches-btn"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform">
              <Search className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Discover Matches</h3>
            <p className="text-gray-600">Find your perfect match</p>
          </button>

          <button
            onClick={() => navigate('/matches')}
            className="card p-6 text-center hover:scale-105 transition-all duration-300 group"
            data-testid="my-matches-btn"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">My Matches</h3>
            <p className="text-gray-600">View your connections</p>
          </button>

          <button
            onClick={() => navigate('/profile-setup')}
            className="card p-6 text-center hover:scale-105 transition-all duration-300 group"
            data-testid="edit-profile-btn"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform">
              <Star className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Edit Profile</h3>
            <p className="text-gray-600">Complete your profile</p>
          </button>

          <button
            onClick={() => navigate('/buddy-conversations')}
            className="card p-6 text-center hover:scale-105 transition-all duration-300 group"
            data-testid="buddy-conversations-btn"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Virtual Buddy 🤖</h3>
            <p className="text-gray-600">AI compatibility reports</p>
          </button>
        </div>

        {/* Recent Matches */}
        {recentMatches.length > 0 && (
          <div className="card p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Recent Matches</h2>
              <button
                onClick={() => navigate('/matches')}
                className="text-primary-600 hover:text-primary-700 font-medium"
                data-testid="view-all-matches-btn"
              >
                View All
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentMatches.map((match) => (
                <div
                  key={match.match_id}
                  className="bg-gray-50 rounded-2xl p-6 hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => navigate(`/chat/${match.match_id}`)}
                  data-testid={`recent-match-${match.match_id}`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-white text-xl font-bold">
                        {match.user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {match.user.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3">
                      {match.user.age} years old
                    </p>
                    <div className="flex justify-center">
                      <MessageCircle className="w-5 h-5 text-primary-500" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State for No Matches */}
        {recentMatches.length === 0 && (
          <div className="card p-12 text-center">
            <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Start Your Journey!
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              You haven't made any matches yet. Complete your profile and start discovering amazing people!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/profile-setup')}
                className="btn-primary"
                data-testid="complete-profile-btn"
              >
                Complete Profile
              </button>
              <button
                onClick={() => navigate('/discover')}
                className="btn-secondary"
                data-testid="start-matching-btn"
              >
                Start Matching
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;