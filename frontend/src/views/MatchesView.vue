<template>
  <div class="matches-container">
    <!-- Header -->
    <div class="header">
      <h1>💕 Your Matches</h1>
      <div class="nav-buttons">
        <button @click="$router.push('/swipe')" class="nav-btn">🔍 Discover</button>
        <button @click="logout" class="logout-btn">Logout</button>
      </div>
    </div>

    <!-- Matches Grid -->
    <div class="matches-content" v-if="!loading">
      <div v-if="matches.length === 0" class="no-matches">
        <h2>🔍 No matches yet!</h2>
        <p>Keep swiping to find your perfect match</p>
        <button @click="$router.push('/swipe')" class="discover-btn">Start Swiping</button>
      </div>

      <div v-else class="matches-grid">
        <div 
          v-for="match in matches" 
          :key="match.match_id"
          class="match-card"
          @click="openChat(match)"
        >
          <div class="match-photo">
            📸
          </div>
          <div class="match-info">
            <h3>{{ match.match_name }}</h3>
            <p class="match-age">{{ match.match_age }} years old</p>
            <p class="last-message" v-if="match.last_message">
              {{ match.last_message }}
            </p>
            <p class="match-time">
              Matched {{ formatDate(match.matched_at) }}
            </p>
          </div>
          <div class="chat-indicator">💬</div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <h2>Loading your matches... 💕</h2>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

// Data
const matches = ref([])
const loading = ref(true)

// Load matches on mount
onMounted(() => {
  loadMatches()
})

// Load user's matches
const loadMatches = async () => {
  loading.value = true
  try {
    // We need to create this API endpoint
    const response = await api.get('/api/matches')
    matches.value = response.data.matches
  } catch (error) {
    console.error('Error loading matches:', error)
    // For now, let's create some dummy data to test the UI
    matches.value = [
      {
        match_id: '1',
        match_name: 'Sarah',
        match_age: 23,
        matched_at: new Date().toISOString(),
        last_message: 'Hey! How are you doing? 😊'
      }
    ]
  } finally {
    loading.value = false
  }
}

// Open chat with a match
const openChat = (match) => {
  router.push(`/chat/${match.match_id}`)
}

// Format date
const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return date.toLocaleDateString()
}

// Logout
const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
</script>

<style scoped>
.matches-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
}

.header h1 {
  color: white;
  font-size: 2rem;
  margin: 0;
}

.nav-buttons {
  display: flex;
  gap: 10px;
}

.nav-btn, .logout-btn {
  background: rgba(255,255,255,0.2);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
}

.matches-content {
  padding: 20px;
}

.no-matches {
  text-align: center;
  color: white;
  padding: 100px 20px;
}

.no-matches h2 {
  font-size: 2rem;
  margin-bottom: 20px;
}

.discover-btn {
  background: linear-gradient(135deg, #e91e63, #f06292);
  color: white;
  border: none;
  padding: 15px 30px;
  border-radius: 25px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 20px;
}

.matches-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.match-card {
  background: white;
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 10px 20px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: transform 0.3s ease;
  display: flex;
  align-items: center;
  gap: 15px;
}

.match-card:hover {
  transform: translateY(-5px);
}

.match-photo {
  width: 60px;
  height: 60px;
  background: linear-gradient(45deg, #f093fb 0%, #f5576c 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.match-info {
  flex: 1;
}

.match-info h3 {
  margin: 0 0 5px 0;
  color: #333;
  font-size: 1.2rem;
}

.match-age {
  color: #666;
  margin: 0 0 8px 0;
  font-size: 0.9rem;
}

.last-message {
  color: #555;
  margin: 0 0 5px 0;
  font-size: 0.9rem;
  font-style: italic;
}

.match-time {
  color: #999;
  margin: 0;
  font-size: 0.8rem;
}

.chat-indicator {
  font-size: 1.5rem;
  opacity: 0.7;
}

.loading {
  text-align: center;
  color: white;
  padding: 100px 20px;
}
</style>
