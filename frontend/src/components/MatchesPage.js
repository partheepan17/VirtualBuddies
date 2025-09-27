import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Heart, 
  MessageCircle, 
  ArrowLeft, 
  Calendar,
  Search,
  Filter
} from 'lucide-react';
import { apiUtils } from '../utils/api';
import toast from 'react-hot-toast';

const MatchesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const response = await apiUtils.matches.getMyMatches();
      setMatches(response.data.matches);
    } catch (error) {
      console.error('Error loading matches:', error);
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const filteredMatches = matches.filter(match =>
    match.user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your matches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
              data-testid="back-to-dashboard-btn"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Dashboard
            </button>

            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">My Matches</span>
            </div>

            <div className="w-20"></div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {matches.length > 0 ? (
          <>
            {/* Search and Filter */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-10"
                    placeholder="Search matches..."
                    data-testid="search-matches-input"
                  />
                </div>
                <button className="btn-secondary flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filter
                </button>
              </div>
            </div>

            {/* Matches Count */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Your Matches ({filteredMatches.length})
              </h1>
              <p className="text-gray-600">
                {filteredMatches.length > 0 
                  ? "Start a conversation and make a connection!"
                  : searchTerm 
                    ? "No matches found for your search"
                    : "No matches yet"
                }
              </p>
            </div>

            {/* Matches Grid */}
            {filteredMatches.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMatches.map((match) => (
                  <div
                    key={match.match_id}
                    className="card p-6 hover:scale-105 transition-all duration-300 cursor-pointer"
                    onClick={() => navigate(`/chat/${match.match_id}`)}
                    data-testid={`match-card-${match.match_id}`}
                  >
                    {/* Profile Image Placeholder */}
                    <div className="w-24 h-24 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-white text-2xl font-bold">
                        {match.user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    {/* User Info */}
                    <div className="text-center">
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">
                        {match.user.name}
                      </h3>
                      <p className="text-gray-600 mb-3 flex items-center justify-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {match.user.age} years old
                      </p>

                      {/* Match Date */}
                      <p className="text-sm text-gray-500 mb-4">
                        Matched {formatDate(match.created_at)}
                      </p>

                      {/* Chat Button */}
                      <button 
                        className="btn-primary w-full flex items-center justify-center gap-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/chat/${match.match_id}`);
                        }}
                        data-testid={`chat-btn-${match.match_id}`}
                      >
                        <MessageCircle className="w-5 h-5" />
                        Start Chat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : searchTerm ? (
              /* No Search Results */
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  No matches found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try searching with a different name
                </p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="btn-secondary"
                  data-testid="clear-search-btn"
                >
                  Clear Search
                </button>
              </div>
            ) : null}
          </>
        ) : (
          /* No Matches State */
          <div className="text-center py-16">
            <div className="w-32 h-32 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-8">
              <Heart className="w-16 h-16 text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              No matches yet
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start discovering people and liking profiles to get your first match! 
              The more you engage, the better your recommendations become.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/discover')}
                className="btn-primary"
                data-testid="start-discovering-btn"
              >
                Start Discovering
              </button>
              <button
                onClick={() => navigate('/profile-setup')}
                className="btn-secondary"
                data-testid="complete-profile-btn"
              >
                Complete Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchesPage;