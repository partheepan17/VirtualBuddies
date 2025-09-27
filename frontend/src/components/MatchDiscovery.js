import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Heart, 
  X, 
  ArrowLeft, 
  MapPin, 
  Calendar,
  Sparkles,
  RotateCcw,
  Filter
} from 'lucide-react';
import { apiUtils } from '../utils/api';
import toast from 'react-hot-toast';

const MatchDiscovery = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchInfo, setMatchInfo] = useState(null);
  const [swipeDirection, setSwipeDirection] = useState(null);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const response = await apiUtils.matches.discover();
      setMatches(response.data.matches);
      setCurrentMatchIndex(0);
    } catch (error) {
      console.error('Error loading matches:', error);
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    if (actionLoading || currentMatchIndex >= matches.length) return;
    
    setActionLoading(true);
    setSwipeDirection(action === 'like' ? 'right' : 'left');
    
    try {
      const currentMatch = matches[currentMatchIndex];
      const response = await apiUtils.matches.action(currentMatch.user_id, action);
      
      if (response.data.is_match && action === 'like') {
        setMatchInfo({
          name: currentMatch.name,
          message: response.data.message
        });
        setShowMatchModal(true);
      } else if (action === 'like') {
        toast.success('Like sent! 💕');
      }
      
      // Move to next match after animation
      setTimeout(() => {
        setCurrentMatchIndex(prev => prev + 1);
        setSwipeDirection(null);
      }, 300);
      
    } catch (error) {
      console.error('Error sending action:', error);
      toast.error('Action failed. Please try again.');
      setSwipeDirection(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuddyChat = async () => {
    if (actionLoading || currentMatchIndex >= matches.length) return;
    
    setActionLoading(true);
    
    try {
      const currentMatch = matches[currentMatchIndex];
      const response = await apiUtils.buddy.initiateChat(currentMatch.user_id);
      
      if (response.data.success) {
        toast.success('🤖 Virtual Buddies are chatting! Check your compatibility report.');
        
        // Show buddy analysis modal or navigate to buddy conversations
        setTimeout(() => {
          navigate('/buddy-conversations');
        }, 1500);
      }
      
    } catch (error) {
      console.error('Error initiating buddy chat:', error);
      toast.error('Failed to start buddy chat. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMatchModalClose = () => {
    setShowMatchModal(false);
    setMatchInfo(null);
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
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Finding amazing people for you...</p>
        </div>
      </div>
    );
  }

  const currentMatch = matches[currentMatchIndex];
  const hasMatches = matches.length > 0 && currentMatchIndex < matches.length;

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
              <span className="text-xl font-bold gradient-text">Discover</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={loadMatches}
                className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
                data-testid="refresh-matches-btn"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-600 hover:text-gray-800 transition-colors">
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-8">
        {hasMatches ? (
          <>
            {/* Match Counter */}
            <div className="text-center mb-6">
              <p className="text-gray-600">
                {currentMatchIndex + 1} of {matches.length} matches
              </p>
            </div>

            {/* Match Card */}
            <div className="relative mb-8">
              <div 
                className={`match-card ${swipeDirection ? `swipe-${swipeDirection}` : ''}`}
                style={{ height: '600px' }}
                data-testid={`match-card-${currentMatch.user_id}`}
              >
                {/* Profile Image Placeholder */}
                <div className="h-3/5 bg-gradient-to-br from-primary-200 to-accent-200 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-32 h-32 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-4xl font-bold">
                        {currentMatch.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  
                  {/* Intent Badge */}
                  <div className="absolute top-4 left-4">
                    <div className={getIntentBadgeClass(currentMatch.intent)}>
                      {currentMatch.intent === 'both' ? 'Dating & Matrimony' : 
                       currentMatch.intent === 'dating' ? 'Dating' : 'Matrimony'}
                    </div>
                  </div>
                </div>

                {/* Profile Info */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {currentMatch.name}
                    </h2>
                    <span className="text-xl text-gray-600 flex items-center">
                      <Calendar className="w-5 h-5 mr-1" />
                      {currentMatch.age}
                    </span>
                  </div>

                  {currentMatch.location && (
                    <div className="flex items-center text-gray-600 mb-4">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>{currentMatch.location}</span>
                    </div>
                  )}

                  {currentMatch.bio && (
                    <p className="text-gray-700 mb-4 line-clamp-3">
                      {currentMatch.bio}
                    </p>
                  )}

                  {currentMatch.interests && currentMatch.interests.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Interests</h3>
                      <div className="flex flex-wrap gap-2">
                        {currentMatch.interests.slice(0, 6).map((interest, index) => (
                          <span
                            key={index}
                            className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                          >
                            {interest}
                          </span>
                        ))}
                        {currentMatch.interests.length > 6 && (
                          <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                            +{currentMatch.interests.length - 6} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center items-center space-x-4">
              <button
                onClick={() => handleAction('skip')}
                disabled={actionLoading}
                className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-red-500 hover:scale-110 transition-all duration-200 disabled:opacity-50"
                data-testid="skip-btn"
              >
                <X className="w-8 h-8" />
              </button>

              <button
                onClick={() => handleBuddyChat()}
                disabled={actionLoading}
                className="w-18 h-18 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-all duration-200 disabled:opacity-50 px-4 py-3"
                data-testid="buddy-chat-btn"
              >
                <div className="text-center">
                  <Sparkles className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-xs font-medium">Buddies Chat</span>
                </div>
              </button>

              <button
                onClick={() => handleAction('like')}
                disabled={actionLoading}
                className="w-20 h-20 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-all duration-200 disabled:opacity-50 heart-animation"
                data-testid="like-btn"
              >
                <Heart className="w-10 h-10" />
              </button>
            </div>

            {/* Instructions */}
            <div className="text-center mt-8 text-gray-600">
              <p className="text-sm">
                Tap ❤️ to like or ✕ to pass
              </p>
            </div>
          </>
        ) : (
          /* No More Matches */
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              You're all caught up!
            </h2>
            <p className="text-gray-600 mb-8 max-w-sm mx-auto">
              No more profiles to show right now. Check back later for new matches or update your preferences.
            </p>
            <div className="flex flex-col gap-4">
              <button
                onClick={loadMatches}
                className="btn-primary"
                data-testid="refresh-btn"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Refresh
              </button>
              <button
                onClick={() => navigate('/matches')}
                className="btn-secondary"
                data-testid="view-matches-btn"
              >
                View My Matches
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Match Modal */}
      {showMatchModal && matchInfo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center animate-bounce-in">
            <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              It's a Match! 🎉
            </h2>
            <p className="text-gray-600 mb-2">
              You and {matchInfo.name} liked each other!
            </p>
            <p className="text-sm text-gray-500 mb-8">
              You can now start chatting
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  handleMatchModalClose();
                  navigate('/matches');
                }}
                className="btn-primary"
                data-testid="start-chatting-btn"
              >
                Start Chatting
              </button>
              <button
                onClick={handleMatchModalClose}
                className="btn-secondary"
                data-testid="keep-swiping-btn"
              >
                Keep Swiping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchDiscovery;