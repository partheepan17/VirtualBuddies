import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  Send, 
  Heart, 
  MoreVertical,
  Phone,
  Video,
  Info,
  Bot,
  Lightbulb
} from 'lucide-react';
import { apiUtils } from '../utils/api';
import toast from 'react-hot-toast';

const ChatPage = () => {
  const navigate = useNavigate();
  const { matchId } = useParams();
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showBuddyCoach, setShowBuddyCoach] = useState(false);
  const [advice, setAdvice] = useState('');
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [conversationStarters, setConversationStarters] = useState([]);
  const messagesEndRef = useRef(null);

  // Mock messages for demo (replace with real API calls later)
  const mockMessages = [
    {
      id: 1,
      sender_id: 'other',
      message: "Hi! Nice to meet you! I saw that we both love hiking 🏔️",
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
    },
    {
      id: 2,
      sender_id: user?.user_id,
      message: "Hey! Yes, I love outdoor adventures! Do you have a favorite hiking spot?",
      timestamp: new Date(Date.now() - 3000000), // 50 minutes ago
    },
    {
      id: 3,
      sender_id: 'other',
      message: "I recently discovered this amazing trail in the mountains. The view from the top is incredible! Would love to share some photos with you 📸",
      timestamp: new Date(Date.now() - 2400000), // 40 minutes ago
    }
  ];

  useEffect(() => {
    loadMatchDetails();
    loadMessages();
  }, [matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadMatchDetails = async () => {
    try {
      // Get match details from the matches list
      const response = await apiUtils.matches.getMyMatches();
      const foundMatch = response.data.matches.find(m => m.match_id === matchId);
      
      if (foundMatch) {
        setMatch(foundMatch);
      } else {
        toast.error('Match not found');
        navigate('/matches');
      }
    } catch (error) {
      console.error('Error loading match details:', error);
      toast.error('Failed to load match details');
    }
  };

  const loadMessages = async () => {
    setLoading(true);
    try {
      // For now, use mock messages
      // Later: const response = await apiUtils.chat.getMessages(matchId);
      setMessages(mockMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    const messageText = newMessage.trim();
    setNewMessage('');

    // Add message to local state immediately for better UX
    const newMsg = {
      id: Date.now(),
      sender_id: user.user_id,
      message: messageText,
      timestamp: new Date()
    };

    try {
      setMessages(prev => [...prev, newMsg]);

      // Later: await apiUtils.chat.sendMessage(matchId, messageText);
      toast.success('Message sent! 💌');
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      // Remove the message from local state if it failed
      setMessages(prev => prev.filter(msg => msg.id !== newMsg.id));
    } finally {
      setSending(false);
    }
  };

  const getBuddyAdvice = async (situation) => {
    setAdviceLoading(true);
    try {
      const response = await apiUtils.buddy.getAdvice(situation);
      setAdvice(response.data.advice);
    } catch (error) {
      console.error('Error getting advice:', error);
      toast.error('Failed to get advice');
    } finally {
      setAdviceLoading(false);
    }
  };

  const getConversationStarters = async () => {
    try {
      const response = await apiUtils.buddy.getConversationStarters(match.user.user_id);
      setConversationStarters(response.data.conversation_starters);
    } catch (error) {
      console.error('Error getting conversation starters:', error);
    }
  };

  useEffect(() => {
    if (match && messages.length <= 3) {
      getConversationStarters();
    }
  }, [match, messages.length]);

  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = now - date;
    const diffHours = diffTime / (1000 * 60 * 60);
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    if (diffHours < 1) {
      return 'Just now';
    } else if (diffHours < 24) {
      return `${Math.floor(diffHours)}h ago`;
    } else if (diffDays < 7) {
      return `${Math.floor(diffDays)}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading || !match) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Chat Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/matches')}
              className="mr-4 p-2 text-gray-600 hover:text-gray-800 transition-colors"
              data-testid="back-to-matches-btn"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            
            <div 
              className="flex items-center cursor-pointer"
              onClick={() => toast('Profile details coming soon! 👤')}
              data-testid="match-profile-btn"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">
                  {match.user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">{match.user.name}</h2>
                <p className="text-sm text-gray-500">Online now</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button 
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
              onClick={() => toast('Voice calls coming soon! 📞')}
              data-testid="voice-call-btn"
            >
              <Phone className="w-6 h-6" />
            </button>
            <button 
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
              onClick={() => toast('Video calls coming soon! 📹')}
              data-testid="video-call-btn"
            >
              <Video className="w-6 h-6" />
            </button>
            <button 
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
              onClick={() => setShowBuddyCoach(true)}
              data-testid="buddy-coach-btn"
            >
              <Bot className="w-6 h-6" />
            </button>
            <button 
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
              onClick={() => toast('More options coming soon! ⚙️')}
              data-testid="more-options-btn"
            >
              <MoreVertical className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Match Notification */}
        <div className="match-notification mx-auto max-w-sm mb-6">
          <div className="flex items-center justify-center mb-2">
            <Heart className="w-6 h-6 text-white mr-2" />
            <span className="font-semibold text-white">It's a Match!</span>
          </div>
          <p className="text-white/90 text-sm">
            You and {match.user.name} liked each other. Start the conversation!
          </p>
        </div>

        {/* Messages */}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender_id === user.user_id ? 'justify-end' : 'justify-start'}`}
            data-testid={`message-${message.id}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-3 ${
                message.sender_id === user.user_id
                  ? 'chat-bubble-sent'
                  : 'chat-bubble-received'
              }`}
            >
              <p className="text-sm">{message.message}</p>
              <p className={`text-xs mt-1 ${
                message.sender_id === user.user_id
                  ? 'text-white/70'
                  : 'text-gray-500'
              }`}>
                {formatMessageTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}

        {/* Typing Indicator (when other user is typing) */}
        {/* <div className="typing-indicator">
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
        </div> */}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={sendMessage} className="flex items-center space-x-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 input-field"
            disabled={sending}
            data-testid="message-input"
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="btn-primary p-3 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="send-message-btn"
          >
            {sending ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </form>
        
        {/* Conversation Starters */}
        {messages.length <= 3 && (
          <div className="mt-3">
            <p className="text-sm text-gray-500 mb-2">Conversation starters:</p>
            <div className="flex flex-wrap gap-2">
              {[
                "What's your favorite travel destination?",
                "Tell me about your hobbies!",
                "What's your idea of a perfect weekend?"
              ].map((starter, index) => (
                <button
                  key={index}
                  onClick={() => setNewMessage(starter)}
                  className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-full transition-colors"
                  data-testid={`conversation-starter-${index}`}
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;