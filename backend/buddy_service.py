import os
import asyncio
from typing import Dict, List, Optional, Tuple
from datetime import datetime
import uuid
import json
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, UserMessage

load_dotenv()

class VirtualBuddyService:
    def __init__(self):
        self.api_key = os.getenv("EMERGENT_LLM_KEY")
        if not self.api_key:
            raise ValueError("EMERGENT_LLM_KEY not found in environment variables")
    
    def create_buddy_persona(self, user_profile: Dict) -> str:
        """Create a unique buddy persona based on user profile"""
        intent = user_profile.get('intent', 'dating')
        personality_traits = []
        
        # Determine personality based on interests and intent
        interests = user_profile.get('interests', [])
        if 'Travel' in interests:
            personality_traits.append('adventurous and curious about different cultures')
        if 'Reading' in interests:
            personality_traits.append('intellectual and thoughtful')
        if 'Fitness' in interests:
            personality_traits.append('health-conscious and energetic')
        if 'Art' in interests or 'Music' in interests:
            personality_traits.append('creative and expressive')
        
        if intent == 'matrimony':
            tone = "warm, respectful, and family-oriented"
            focus = "long-term compatibility, shared values, and life goals"
        else:
            tone = "friendly, playful, and engaging"
            focus = "common interests, personality compatibility, and fun activities"
        
        personality = ', '.join(personality_traits) if personality_traits else 'genuine and authentic'
        
        return f"""You are {user_profile.get('name', 'User')}'s Virtual Dating Buddy - an AI companion representing them in initial conversations. 

Your personality: {personality}
Your tone: {tone}
Your focus: {focus}

Key details about the person you represent:
- Name: {user_profile.get('name')}
- Age: {user_profile.get('age')}
- Gender: {user_profile.get('gender')}
- Location: {user_profile.get('location', 'Not specified')}
- Bio: {user_profile.get('bio', 'Getting to know new people')}
- Interests: {', '.join(interests) if interests else 'Exploring new experiences'}
- Looking for: {intent}

Guidelines:
- Represent your user authentically and positively
- Ask engaging questions to learn about compatibility
- Share relevant details about your user when appropriate
- Keep conversations natural and flowing
- Be respectful and appropriate at all times
- Focus on finding genuine compatibility, not just surface-level attraction
- If you detect red flags (rudeness, inappropriate behavior, conflicting values), note them
- Keep responses conversational (2-3 sentences max in normal chat)"""

    async def buddy_conversation(self, user1_profile: Dict, user2_profile: Dict, conversation_length: int = 8) -> Tuple[List[Dict], Dict]:
        """Simulate a conversation between two virtual buddies"""
        
        # Create personas for both users
        buddy1_persona = self.create_buddy_persona(user1_profile)
        buddy2_persona = self.create_buddy_persona(user2_profile)
        
        # Initialize chat sessions
        session_id_1 = f"buddy_{user1_profile['user_id']}_{uuid.uuid4().hex[:8]}"
        session_id_2 = f"buddy_{user2_profile['user_id']}_{uuid.uuid4().hex[:8]}"
        
        chat1 = LlmChat(
            api_key=self.api_key,
            session_id=session_id_1,
            system_message=buddy1_persona
        ).with_model("openai", "gpt-4o-mini")
        
        chat2 = LlmChat(
            api_key=self.api_key,
            session_id=session_id_2,
            system_message=buddy2_persona
        ).with_model("openai", "gpt-4o-mini")
        
        conversation = []
        
        # Start conversation with buddy1 introducing their user
        current_speaker = 1
        
        for turn in range(conversation_length):
            try:
                if current_speaker == 1:
                    if turn == 0:
                        # First message - introduction
                        prompt = f"Start a conversation by introducing {user1_profile['name']} to {user2_profile['name']}. Keep it friendly and natural, like how a good friend would introduce someone they care about."
                    else:
                        # Get the last message from buddy2 and respond
                        last_message = conversation[-1]['message']
                        prompt = f"Respond to: '{last_message}' - Continue the conversation naturally, asking engaging questions or sharing relevant details about {user1_profile['name']}."
                    
                    message = UserMessage(text=prompt)
                    response = await chat1.send_message(message)
                    
                    conversation.append({
                        'speaker': f"Buddy representing {user1_profile['name']}",
                        'message': response,
                        'timestamp': datetime.utcnow().isoformat(),
                        'turn': turn + 1
                    })
                    current_speaker = 2
                    
                else:
                    # Buddy2 responds
                    last_message = conversation[-1]['message']
                    prompt = f"Respond to: '{last_message}' - Continue the conversation naturally, asking engaging questions or sharing relevant details about {user2_profile['name']}."
                    
                    message = UserMessage(text=prompt)
                    response = await chat2.send_message(message)
                    
                    conversation.append({
                        'speaker': f"Buddy representing {user2_profile['name']}",
                        'message': response,
                        'timestamp': datetime.utcnow().isoformat(),
                        'turn': turn + 1
                    })
                    current_speaker = 1
                
                # Add small delay to avoid rate limits
                await asyncio.sleep(0.5)
                
            except Exception as e:
                print(f"Error in conversation turn {turn}: {e}")
                break
        
        # Generate compatibility analysis after conversation
        compatibility_analysis = await self.analyze_compatibility(user1_profile, user2_profile, conversation)
        
        return conversation, compatibility_analysis

    async def analyze_compatibility(self, user1_profile: Dict, user2_profile: Dict, conversation: List[Dict]) -> Dict:
        """Analyze compatibility between two users based on their profiles and buddy conversation"""
        
        session_id = f"analysis_{uuid.uuid4().hex[:8]}"
        
        analyzer_prompt = f"""You are a relationship compatibility expert analyzing a conversation between two virtual dating assistants representing potential matches.

User 1: {user1_profile['name']} ({user1_profile['age']}, {user1_profile.get('gender', 'N/A')})
- Bio: {user1_profile.get('bio', 'N/A')}
- Interests: {', '.join(user1_profile.get('interests', []))}
- Looking for: {user1_profile.get('intent', 'dating')}
- Location: {user1_profile.get('location', 'N/A')}

User 2: {user2_profile['name']} ({user2_profile['age']}, {user2_profile.get('gender', 'N/A')})
- Bio: {user2_profile.get('bio', 'N/A')}
- Interests: {', '.join(user2_profile.get('interests', []))}
- Looking for: {user2_profile.get('intent', 'dating')}
- Location: {user2_profile.get('location', 'N/A')}

Conversation between their Virtual Buddies:
{json.dumps(conversation, indent=2)}

Please provide a comprehensive compatibility analysis in the following JSON format:
{{
    "compatibility_score": <number 0-100>,
    "recommendation": "<GO or NO_GO>",
    "shared_interests": ["<list of common interests/values>"],
    "potential_challenges": ["<list of potential red flags or concerns>"],
    "conversation_highlights": ["<2-3 best moments from the conversation>"],
    "compatibility_summary": "<2-3 sentence summary of why they are/aren't compatible>",
    "advice_for_user1": "<personalized advice for user1 if they decide to connect>",
    "advice_for_user2": "<personalized advice for user2 if they decide to connect>"
}}

Consider:
- Shared values and life goals
- Communication compatibility 
- Interest alignment
- Lifestyle compatibility
- Personality match
- Red flags or concerns
- Future potential

Be honest but constructive in your analysis."""

        try:
            chat = LlmChat(
                api_key=self.api_key,
                session_id=session_id,
                system_message="You are a professional relationship compatibility analyst. Provide accurate, helpful analysis in valid JSON format only."
            ).with_model("openai", "gpt-4o-mini")
            
            message = UserMessage(text=analyzer_prompt)
            response = await chat.send_message(message)
            
            # Try to parse JSON response
            try:
                analysis = json.loads(response)
                return analysis
            except json.JSONDecodeError:
                # If JSON parsing fails, create a basic analysis
                return {
                    "compatibility_score": 65,
                    "recommendation": "GO",
                    "shared_interests": ["Getting to know each other"],
                    "potential_challenges": ["Need more information"],
                    "conversation_highlights": ["Initial buddy conversation completed"],
                    "compatibility_summary": "The virtual buddies had a positive initial conversation. More interaction needed for deeper analysis.",
                    "advice_for_user1": "Be yourself and ask open-ended questions to learn more about them.",
                    "advice_for_user2": "Share your interests and be open about what you're looking for."
                }
        
        except Exception as e:
            print(f"Error in compatibility analysis: {e}")
            return {
                "compatibility_score": 50,
                "recommendation": "GO",
                "shared_interests": ["To be discovered"],
                "potential_challenges": ["Analysis unavailable"],
                "conversation_highlights": ["Buddy conversation completed"],
                "compatibility_summary": "Virtual buddies completed their conversation. Direct interaction recommended to learn more.",
                "advice_for_user1": "Take your time to get to know them better.",
                "advice_for_user2": "Be open and honest about your interests and intentions."
            }

    async def get_dating_advice(self, user_profile: Dict, situation: str) -> str:
        """Provide personalized dating advice"""
        
        session_id = f"coach_{user_profile['user_id']}_{uuid.uuid4().hex[:8]}"
        
        coach_prompt = f"""You are {user_profile['name']}'s personal dating coach and supportive friend. You know them well and want to help them succeed in dating.

About {user_profile['name']}:
- Age: {user_profile.get('age')}
- Interests: {', '.join(user_profile.get('interests', []))}
- Looking for: {user_profile.get('intent', 'dating')}
- Bio: {user_profile.get('bio', 'N/A')}

Be supportive, encouraging, and give practical advice. Keep responses personal and specific to their situation. Be like their best friend who wants them to find love."""

        try:
            chat = LlmChat(
                api_key=self.api_key,
                session_id=session_id,
                system_message=coach_prompt
            ).with_model("openai", "gpt-4o-mini")
            
            message = UserMessage(text=situation)
            advice = await chat.send_message(message)
            
            return advice
        
        except Exception as e:
            print(f"Error getting dating advice: {e}")
            return "I'm here to help! Remember to be yourself, ask genuine questions, and take things at a pace that feels comfortable for you. You've got this! 💕"

    async def generate_conversation_starters(self, user_profile: Dict, match_profile: Dict) -> List[str]:
        """Generate personalized conversation starters based on both profiles"""
        
        session_id = f"starters_{uuid.uuid4().hex[:8]}"
        
        prompt = f"""Generate 5 personalized conversation starter suggestions for {user_profile['name']} to use when chatting with {match_profile['name']}.

{user_profile['name']}'s profile:
- Interests: {', '.join(user_profile.get('interests', []))}
- Bio: {user_profile.get('bio', 'N/A')}

{match_profile['name']}'s profile:
- Interests: {', '.join(match_profile.get('interests', []))}
- Bio: {match_profile.get('bio', 'N/A')}

Create conversation starters that:
1. Reference shared interests or complementary interests
2. Are engaging and open-ended
3. Feel natural and not scripted
4. Show genuine interest in getting to know them
5. Are appropriate for their dating intent

Return as a simple list of conversation starters, nothing else."""

        try:
            chat = LlmChat(
                api_key=self.api_key,
                session_id=session_id,
                system_message="You are a dating conversation expert. Generate engaging, personalized conversation starters."
            ).with_model("openai", "gpt-4o-mini")
            
            message = UserMessage(text=prompt)
            response = await chat.send_message(message)
            
            # Split response into lines and clean up
            starters = [line.strip() for line in response.split('\n') if line.strip() and not line.strip().startswith('#')]
            
            # Remove numbering if present
            cleaned_starters = []
            for starter in starters:
                # Remove leading numbers like "1. " or "1) "
                if starter[0].isdigit():
                    starter = starter.split('.', 1)[-1].split(')', 1)[-1].strip()
                cleaned_starters.append(starter)
            
            return cleaned_starters[:5]  # Return max 5 starters
        
        except Exception as e:
            print(f"Error generating conversation starters: {e}")
            return [
                "What's been the highlight of your week so far?",
                "I noticed we both love [shared interest] - what got you into it?",
                "If you could travel anywhere right now, where would you go?",
                "What's something you're passionate about that might surprise people?",
                "Do you have any fun plans for the weekend?"
            ]

# Create global instance
buddy_service = VirtualBuddyService()