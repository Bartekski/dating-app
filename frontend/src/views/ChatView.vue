<template>
  <div class="chat-container">
    <!-- Chat Header -->
    <div class="chat-header">
      <button @click="$router.go(-1)" class="back-btn">← Back</button>
      <div class="match-info">
        <div class="match-avatar">📸</div>
        <h2>{{ matchName || 'Loading...' }}</h2>
      </div>
      <button @click="$router.push('/matches')" class="matches-btn">💕</button>
    </div>

    <!-- Messages -->
    <div class="messages-container" ref="messagesContainer">
      <div 
        v-for="message in messages" 
        :key="message.id"
        class="message"
        :class="{ 'my-message': message.is_mine, 'their-message': !message.is_mine }"
      >
        <div class="message-content">
          <p>{{ message.content }}</p>
          <span class="message-time">{{ formatTime(message.created_at) }}</span>
        </div>
      </div>
      
      <div v-if="messages.length === 0" class="no-messages">
        <h3>💕 Start the conversation!</h3>
        <p>Say something nice to break the ice</p>
      </div>
    </div>

    <!-- Message Input -->
    <div class="message-input-container">
      <form @submit.prevent="sendMessage" class="message-form">
        <input 
          v-model="newMessage" 
          type="text" 
          placeholder="Type a message..."
          class="message-input"
          :disabled="sending"
        />
        <button type="submit" class="send-btn" :disabled="!newMessage.trim() || sending">
          {{ sending ? '📤' : '💕' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { messageAPI } from '../services/api'

const route = useRoute()
const router = useRouter()

// Data
const messages = ref([])
const newMessage = ref('')
const sending = ref(false)
const loading = ref(true)
const matchName = ref('')
const messagesContainer = ref(null)

// Get match ID from route
const matchId = route.params.matchId

onMounted(() => {
  loadMessages()
  // Auto-refresh messages every 3 seconds
  setInterval(loadMessages, 3000)
})

// Load messages for this match
const loadMessages = async () => {
  try {
    const response = await messageAPI.getMessages(matchId)
    messages.value = response.data.messages
    
    // Set match name from first message
    if (messages.value.length > 0) {
      const firstOtherMessage = messages.value.find(m => !m.is_mine)
      if (firstOtherMessage) {
        matchName.value = firstOtherMessage.sender_name
      }
    } else {
      matchName.value = 'Your Match'
    }
    
    // Scroll to bottom
    await nextTick()
    scrollToBottom()
    
  } catch (error) {
    console.error('Error loading messages:', error)
    // Create some dummy messages for testing
    messages.value = [
      {
        id: 1,
        content: "Hey! Thanks for the match! 😊",
        is_mine: false,
        sender_name: "Sarah",
        created_at: new Date(Date.now() - 60000).toISOString()
      },
      {
        id: 2,
        content: "Hi Sarah! Nice to meet you! How's your day going?",
        is_mine: true,
        created_at: new Date(Date.now() - 30000).toISOString()
      }
    ]
    matchName.value = "Sarah"
  } finally {
    loading.value = false
  }
}

// Send a message
const sendMessage = async () => {
  if (!newMessage.value.trim() || sending.value) return
  
  sending.value = true
  const messageText = newMessage.value.trim()
  
  try {
    const response = await messageAPI.send({
      matchId: matchId,
      content: messageText
    })
    
    // Add message to local array immediately
    messages.value.push({
      id: response.data.messageData.id,
      content: messageText,
      is_mine: true,
      created_at: response.data.messageData.created_at
    })
    
    // Clear input
    newMessage.value = ''
    
    // Scroll to bottom
    await nextTick()
    scrollToBottom()
    
  } catch (error) {
    console.error('Error sending message:', error)
    // For demo purposes, add message anyway
    messages.value.push({
      id: Date.now(),
      content: messageText,
      is_mine: true,
      created_at: new Date().toISOString()
    })
    newMessage.value = ''
    await nextTick()
    scrollToBottom()
  } finally {
    sending.value = false
  }
}

// Scroll to bottom of messages
const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// Format message time
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.chat-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8f9fa;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: linear-gradient(135deg, #e91e63, #f06292);
  color: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.back-btn, .matches-btn {
  background: rgba(255,255,255,0.2);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
}

.match-info {
  display: flex;
  align-items: center;
  gap: 15px;
  flex: 1;
  justify-content: center;
}

.match-avatar {
  width: 40px;
  height: 40px;
  background: rgba(255,255,255,0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.match-info h2 {
  margin: 0;
  font-size: 1.2rem;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fa;
}

.message {
  margin-bottom: 15px;
  display: flex;
}

.my-message {
  justify-content: flex-end;
}

.their-message {
  justify-content: flex-start;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 20px;
  position: relative;
}

.my-message .message-content {
  background: linear-gradient(135deg, #e91e63, #f06292);
  color: white;
  border-bottom-right-radius: 5px;
}

.their-message .message-content {
  background: white;
  color: #333;
  border-bottom-left-radius: 5px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}

.message-content p {
  margin: 0 0 5px 0;
  line-height: 1.4;
}

.message-time {
  font-size: 0.7rem;
  opacity: 0.7;
}

.no-messages {
  text-align: center;
  color: #666;
  padding: 50px 20px;
}

.no-messages h3 {
  color: #e91e63;
  margin-bottom: 10px;
}

.message-input-container {
  padding: 20px;
  background: white;
  border-top: 1px solid #eee;
}

.message-form {
  display: flex;
  gap: 10px;
  max-width: 800px;
  margin: 0 auto;
}

.message-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #f0f0f0;
  border-radius: 25px;
  font-size: 16px;
  outline: none;
  transition: border-color 0.3s;
}

.message-input:focus {
  border-color: #e91e63;
}

.send-btn {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #e91e63, #f06292);
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  transition: transform 0.3s;
}

.send-btn:hover:not(:disabled) {
  transform: scale(1.1);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}
</style>
