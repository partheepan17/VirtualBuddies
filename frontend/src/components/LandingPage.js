import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Users, MessageCircle, Shield, Sparkles, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Smart Matching",
      description: "Advanced algorithms find your perfect compatibility match based on values and interests."
    },
    {
      icon: <MessageCircle className="w-8 h-8" />,
      title: "Meaningful Conversations", 
      description: "Skip the small talk with guided conversation starters and compatibility insights."
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Safe & Verified",
      description: "Comprehensive verification and safety features ensure authentic connections."
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Dating & Matrimony",
      description: "Whether you're dating casually or seeking marriage, find your perfect match."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50">
      {/* Header */}
      <header className="relative z-10 bg-white/80 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold gradient-text">BuddyMatch</span>
            </div>
            <button
              onClick={() => navigate('/auth')}
              className="btn-primary"
              data-testid="header-login-btn"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 mb-8">
              Find Your Perfect
              <span className="gradient-text block">Match Today</span>
            </h1>
            <p className="text-xl lg:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto">
              Connect with like-minded people through intelligent matching. Whether you're looking for love, companionship, or marriage, BuddyMatch helps you find meaningful relationships.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => navigate('/auth')}
                className="btn-primary text-lg px-8 py-4 flex items-center gap-2 group"
                data-testid="hero-get-started-btn"
              >
                Start Your Journey
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center text-gray-600">
                <Users className="w-5 h-5 mr-2" />
                <span>Join 10,000+ happy members</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Cards Animation */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-80 bg-white rounded-3xl shadow-2xl transform rotate-12 opacity-20 animate-bounce"></div>
          <div className="absolute top-40 right-20 w-64 h-80 bg-white rounded-3xl shadow-2xl transform -rotate-12 opacity-20 animate-bounce" style={{animationDelay: '1s'}}></div>
          <div className="absolute bottom-20 left-1/4 w-64 h-80 bg-white rounded-3xl shadow-2xl transform rotate-6 opacity-20 animate-bounce" style={{animationDelay: '2s'}}></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Why Choose BuddyMatch?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We combine cutting-edge technology with human understanding to create meaningful connections.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card p-8 text-center group hover:scale-105 transition-all duration-300"
                data-testid={`feature-card-${index}`}
              >
                <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white group-hover:rotate-12 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary-500 to-accent-500 rounded-3xl p-12 text-white text-center">
            <h2 className="text-4xl font-bold mb-8">Success Stories</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="text-5xl font-bold mb-2">10,000+</div>
                <div className="text-xl opacity-90">Active Members</div>
              </div>
              <div>
                <div className="text-5xl font-bold mb-2">2,500+</div>
                <div className="text-xl opacity-90">Successful Matches</div>
              </div>
              <div>
                <div className="text-5xl font-bold mb-2">95%</div>
                <div className="text-xl opacity-90">Satisfaction Rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Ready to Find Your Match?
          </h2>
          <p className="text-xl text-gray-600 mb-10">
            Join thousands of people who have found love and meaningful relationships through BuddyMatch.
          </p>
          <button
            onClick={() => navigate('/auth')}
            className="btn-primary text-xl px-12 py-4"
            data-testid="cta-get-started-btn"
          >
            Get Started Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">BuddyMatch</span>
            </div>
            <div className="text-gray-400">
              © 2024 BuddyMatch. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;