import React, { useState, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  TextInput, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';

const QUICK_PROMPTS = [
  { label: 'Yellow leaves? 🍂', text: 'Why are my leaves turning yellow?' },
  { label: 'How often to water? 💧', text: 'How often should I water my plants?' },
  { label: 'Sunlight zones? ☀️', text: 'What are the sunlight requirements for plants?' },
  { label: 'Monstera Care 🌿', text: 'How do I care for a Monstera?' },
  { label: 'Rose Care 🌹', text: 'How do I care for a Rose?' }
];

const AdvisorScreen = () => {
  const { colors } = useTheme();
  const { getAIAdvice, plants } = usePlants();
  
  const [messages, setMessages] = useState([
    {
      id: 'msg-init',
      sender: 'ai',
      text: 'Hello! I am your AI Plant Care Advisor. 🤖\n\nAsk me anything about watering schedules, light settings, or diagnostic issues like yellowing leaves. Tap a prompt below or type your own question!',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef();

  const handleSend = async (textToSend) => {
    const prompt = textToSend || inputText;
    if (!prompt.trim()) return;

    // Add user message
    const userMsg = {
      id: 'msg-user-' + Math.random().toString(36).substring(2, 9),
      sender: 'user',
      text: prompt.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Scroll to bottom
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    // Simulate AI response delay
    setTimeout(() => {
      // Find most relevant plant type currently tracked, or default
      const plantType = plants.length > 0 ? plants[0].type : 'houseplant';
      const aiResponse = getAIAdvice(plantType, prompt.trim());

      const aiMsg = {
        id: 'msg-ai-' + Math.random().toString(36).substring(2, 9),
        sender: 'ai',
        text: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
      
      // Scroll to bottom again
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }, 800);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Chat Scroll Area */}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatArea}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <View 
                key={msg.id} 
                style={[
                  styles.msgRow, 
                  { justifyContent: isAI ? 'flex-start' : 'flex-end' }
                ]}
              >
                {isAI && (
                  <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
                    <Feather name="activity" size={14} color={colors.primary} />
                  </View>
                )}
                
                <View 
                  style={[
                    styles.msgBubble, 
                    { 
                      backgroundColor: isAI ? colors.card : colors.primary,
                      borderBottomLeftRadius: isAI ? 4 : 20,
                      borderBottomRightRadius: isAI ? 20 : 4,
                      borderColor: colors.border,
                      borderWidth: isAI ? 1 : 0
                    }
                  ]}
                >
                  <Text style={[styles.msgText, { color: isAI ? colors.textPrimary : '#FFF' }]}>
                    {msg.text}
                  </Text>
                  <Text style={[styles.msgTime, { color: isAI ? colors.textSecondary : 'rgba(255,255,255,0.7)' }]}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <View style={styles.msgRow}>
              <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
              <View style={[styles.msgBubble, styles.typingBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ color: colors.textSecondary, fontStyle: 'italic', fontSize: 12 }}>
                  Advisor is typing...
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Suggestion Chips */}
        <View style={styles.suggestionsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsScroll}>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.suggestionChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => handleSend(prompt.text)}
              >
                <Text style={[styles.suggestionText, { color: colors.textPrimary }]}>{prompt.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input Bar */}
        <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <TextInput
            style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.inputBackground }]}
            placeholder="Ask your plant care advisor..."
            placeholderTextColor={colors.textSecondary + '70'}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSend()}
          />
          <TouchableOpacity 
            style={[styles.sendBtn, { backgroundColor: colors.primary }]}
            onPress={() => handleSend()}
          >
            <Feather name="send" size={16} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatArea: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexGrow: 1,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 16,
    maxWidth: '85%',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  msgBubble: {
    padding: 14,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.01,
    shadowRadius: 3,
    elevation: 1,
  },
  typingBubble: {
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 20,
    borderWidth: 1,
  },
  msgText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '550',
  },
  msgTime: {
    fontSize: 8,
    alignSelf: 'flex-end',
    marginTop: 6,
    fontWeight: '600',
  },
  suggestionsContainer: {
    paddingVertical: 8,
  },
  suggestionsScroll: {
    paddingHorizontal: 16,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    marginRight: 8,
  },
  suggestionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    marginRight: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AdvisorScreen;
