import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  Bot,
  Heart,
  MessageCircle,
  Star,
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { apiUtils } from '../utils/api';
import toast from 'react-hot-toast';

const BuddyConversations = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const response = await apiUtils.buddy.getMyConversations();
      setConversations(response.data.conversations);
    } catch (error) {
      console.error('Error loading buddy conversations:', error);
      toast.error('Failed to load buddy conversations');
    } finally {
      setLoading(false);
    }
  };

  const handleViewAnalysis = async (conversation) => {
    try {
      const response = await apiUtils.buddy.getConversation(conversation.conversation_id);
      setSelectedConversation(response.data);
      setShowAnalysis(true);
    } catch (error) {
      console.error('Error loading conversation details:', error);
      toast.error('Failed to load conversation details');
    }
  };

  const handleDecision = async (conversationId, decision) => {
    try {
      const response = await apiUtils.buddy.makeDecision(conversationId, decision);
      
      if (response.data.match_created) {
        toast.success('🎉 It\'s a mutual match! You can now chat directly.');
        navigate('/matches');
      } else {
        toast.success(response.data.message);
        loadConversations(); // Refresh the list
      }
    } catch (error) {
      console.error('Error making decision:', error);
      toast.error('Failed to record decision');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Consider Carefully';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading buddy conversations...</p>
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
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">Buddy Conversations</span>
            </div>

            <div className="w-20"></div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {conversations.length > 0 ? (
          <>
            {/* Header Info */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Your Virtual Buddy Reports 🤖
              </h1>
              <p className="text-gray-600">
                See what your AI buddy discovered about compatibility with potential matches
              </p>
            </div>

            {/* Conversations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {conversations.map((conversation) => (
                <div
                  key={conversation.conversation_id}
                  className="card p-6 hover:scale-105 transition-all duration-300"
                  data-testid={`buddy-conversation-${conversation.conversation_id}`}
                >
                  {/* User Info */}
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-white font-bold">
                        {conversation.other_user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {conversation.other_user.name}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {conversation.other_user.age} years old
                      </p>
                    </div>
                  </div>

                  {/* Compatibility Score */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">Compatibility Score</span>
                      <span className={`text-2xl font-bold ${getScoreColor(conversation.compatibility_score)}`}>
                        {conversation.compatibility_score}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          conversation.compatibility_score >= 80 ? 'bg-green-500' :
                          conversation.compatibility_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${conversation.compatibility_score}%` }}
                      ></div>
                    </div>
                    <p className={`text-sm mt-1 ${getScoreColor(conversation.compatibility_score)}`}>
                      {getScoreLabel(conversation.compatibility_score)}
                    </p>
                  </div>

                  {/* Recommendation */}
                  <div className="flex items-center mb-4">
                    {conversation.recommendation === 'GO' ? (
                      <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    ) : conversation.recommendation === 'NO_GO' ? (
                      <XCircle className="w-5 h-5 text-red-500 mr-2" />
                    ) : (
                      <Clock className="w-5 h-5 text-yellow-500 mr-2" />
                    )}
                    <span className={`font-medium ${
                      conversation.recommendation === 'GO' ? 'text-green-700' :
                      conversation.recommendation === 'NO_GO' ? 'text-red-700' : 'text-yellow-700'
                    }`}>
                      {conversation.recommendation === 'GO' ? 'Buddy Recommends: GO! 💕' :
                       conversation.recommendation === 'NO_GO' ? 'Buddy Says: Consider Carefully 🤔' :
                       'Analysis in Progress...'}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleViewAnalysis(conversation)}
                      className="flex-1 btn-secondary text-sm"
                      data-testid={`view-analysis-${conversation.conversation_id}`}
                    >
                      View Full Analysis
                    </button>
                    
                    {conversation.recommendation === 'GO' && (
                      <button
                        onClick={() => handleDecision(conversation.conversation_id, 'go')}
                        className="flex-1 btn-primary text-sm"
                        data-testid={`accept-recommendation-${conversation.conversation_id}`}
                      >
                        Accept & Match
                      </button>
                    )}
                  </div>

                  {/* Date */}
                  <div className="mt-4 text-xs text-gray-500 text-center">
                    Buddy chat completed {new Date(conversation.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* No Conversations State */
          <div className="text-center py-16">
            <div className="w-32 h-32 bg-gradient-to-r from-purple-200 to-indigo-200 rounded-full flex items-center justify-center mx-auto mb-8">
              <Bot className="w-16 h-16 text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              No Buddy Conversations Yet
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start using "Let Buddies Chat" when discovering matches to get AI-powered compatibility reports!
            </p>
            <button
              onClick={() => navigate('/discover')}
              className="btn-primary"
              data-testid="start-discovering-btn"
            >
              Discover Matches
            </button>
          </div>
        )}
      </div>

      {/* Analysis Modal */}
      {showAnalysis && selectedConversation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Compatibility Analysis
              </h2>
              <p className="text-gray-600">
                Virtual Buddy report for {selectedConversation.other_user.name}
              </p>
            </div>

            {selectedConversation.compatibility_analysis && (
              <div className="space-y-6">
                {/* Compatibility Score */}
                <div className="text-center">
                  <div className={`text-4xl font-bold mb-2 ${getScoreColor(selectedConversation.compatibility_analysis.compatibility_score)}`}>
                    {selectedConversation.compatibility_analysis.compatibility_score}%
                  </div>
                  <p className="text-gray-600">
                    {selectedConversation.compatibility_analysis.compatibility_summary}
                  </p>
                </div>

                {/* Shared Interests */}
                {selectedConversation.compatibility_analysis.shared_interests?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <Heart className="w-5 h-5 mr-2 text-red-500" />
                      What You Have in Common
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedConversation.compatibility_analysis.shared_interests.map((interest, index) => (
                        <span
                          key={index}
                          className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conversation Highlights */}
                {selectedConversation.compatibility_analysis.conversation_highlights?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <Star className="w-5 h-5 mr-2 text-yellow-500" />
                      Conversation Highlights
                    </h3>
                    <ul className="space-y-2">
                      {selectedConversation.compatibility_analysis.conversation_highlights.map((highlight, index) => (
                        <li key={index} className="text-gray-700 text-sm">
                          • {highlight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Advice */}
                {selectedConversation.compatibility_analysis.advice_for_user1 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <MessageCircle className="w-5 h-5 mr-2 text-blue-500" />
                      Your Buddy's Advice
                    </h3>
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                      <p className="text-blue-800 text-sm">
                        {selectedConversation.compatibility_analysis.advice_for_user1}
                      </p>
                    </div>
                  </div>
                )}

                {/* Decision Buttons */}
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => handleDecision(selectedConversation.conversation_id, 'go')}
                    className="flex-1 btn-primary"
                    data-testid="accept-match-btn"
                  >
                    Accept Recommendation
                  </button>
                  <button
                    onClick={() => handleDecision(selectedConversation.conversation_id, 'no_go')}
                    className="flex-1 btn-secondary"
                    data-testid="decline-match-btn"
                  >
                    Pass This Time
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowAnalysis(false)}
              className="w-full mt-6 btn-secondary"
              data-testid="close-analysis-btn"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuddyConversations;