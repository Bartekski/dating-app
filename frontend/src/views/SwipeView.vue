<template>
  <div class="swipe-container">
    <!-- Header -->
    <div class="header">
      <h1>💕 Discover</h1>
      <div class="user-info">
        <span>Welcome, {{ userProfile?.firstName }}!</span>
        <button @click="$router.push('/matches')" class="matches-btn">💕 Matches</button>
        <button @click="logout" class="logout-btn">Logout</button>
      </div>
    </div>

    <!-- Cards Stack -->
    <div class="cards-container" v-if="currentProfile">
      <div class="card">
        <div class="card-image">
          <div class="photo-placeholder">
            📸
          </div>
        </div>
        
        <div class="card-info">
          <h2>{{ currentProfile.first_name }}, {{ currentProfile.age }}</h2>
          <p class="location" v-if="currentProfile.city">📍 {{ currentProfile.city }}</p>
          <p class="bio">{{ currentProfile.bio || 'No bio available' }}</p>
        </div>
      </div>
    </div>

    <!-- No more profiles -->
    <div v-else-if="!loading && potentialMatches.length === 0" class="no-profiles">
      <h2>🎉 You've seen everyone!</h2>
      <p>Check back later for new profiles</p>
      <button @click="loadPotentialMatches" class="reload-btn">Refresh</button>
      <button @click="$router.push('/matches')" class="matches-btn-large">💕 View Matches</button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <h2>Finding amazing people for you... 💕</h2>
    </div>

    <!-- Action Buttons -->
    <div class="action-buttons" v-if="currentProfile">
      <button @click="swipeLeft" class="pass-btn" :disabled="swiping">
        ❌ Pass
      </button>
      <button @click="swipeRight" class="like-btn" :disabled="swiping">
        💕 Like
      </button>
    </div>

    <!-- Match Modal -->
    <div v-if="showMatchModal" class="match-modal" @click="closeMatchModal">
      <div class="match-content">
        <h1>🎉 IT'S A MATCH! 🎉</h1>
        <p>You and {{ lastMatch?.first_name }} liked each other!</p>
        <div class="match-actions">
          <button @click="closeMatchModal" class="continue-btn">Keep Swiping</button>
          <button @click="goToMatches" class="view-matches-btn">💬 Start Chatting</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { swipeAPI } from '../services/api'

const router = useRouter()

// Data
const potentialMatches = ref([])
const currentCardIndex = ref(0)
const loading = ref(true)
const swiping = ref(false)
const showMatchModal = ref(false)
const lastMatch = ref(null)
const userProfile = ref(null)

// Computed current profile
const currentProfile = computed(() => {
  return potentialMatches.value[currentCardIndex.value] || null
})

// Load user profile
onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    userProfile.value = JSON.parse(userData)
  }
  loadPotentialMatches()
})

// Load potential matches
const loadPotentialMatches = async () => {
  loading.value = true
  try {
    const response = await swipeAPI.getPotential()
    potentialMatches.value = response.data.matches
    currentCardIndex.value = 0
    console.log('Loaded matches:', response.data.matches)
  } catch (error) {
    console.error('Error loading matches:', error)
    potentialMatches.value = []
  } finally {
    loading.value = false
  }
}

// Swipe left (pass)
const swipeLeft = async () => {
  if (!currentProfile.value || swiping.value) return
  
  swiping.value = true
  
  try {
    await swipeAPI.swipe({
      targetUserId: currentProfile.value.user_id,
      direction: 'left'
    })
    
    console.log('Swiped left on:', currentProfile.value.first_name)
    
    // Move to next profile
    currentCardIndex.value++
    
  } catch (error) {
    console.error('Error swiping left:', error)
  } finally {
    swiping.value = false
  }
}

// Swipe right (like)
const swipeRight = async () => {
  if (!currentProfile.value || swiping.value) return
  
  swiping.value = true
  
  try {
    const response = await swipeAPI.swipe({
      targetUserId: currentProfile.value.user_id,
      direction: 'right'
    })
    
    console.log('Swiped right on:', currentProfile.value.first_name)
    console.log('Match result:', response.data)
    
    // Check if it's a match
    if (response.data.isMatch) {
      lastMatch.value = currentProfile.value
      showMatchModal.value = true
    }
    
    // Move to next profile
    currentCardIndex.value++
    
  } catch (error) {
    console.error('Error swiping right:', error)
  } finally {
    swiping.value = false
  }
}

// Close match modal
const closeMatchModal = () => {
  showMatchModal.value = false
  lastMatch.value = null
}

// Go to matches page
const goToMatches = () => {
  showMatchModal.value = false
  lastMatch.value = null
  router.push('/matches')
}

// Logout
const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
</script>

<style scoped>
.swipe-container {
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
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

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
  color: white;
}

.logout-btn, .matches-btn {
  background: rgba(255,255,255,0.2);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
}

.matches-btn {
  background: rgba(233, 30, 99, 0.3);
}

.cards-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  padding: 20px;
}

.card {
  width: 350px;
  height: 600px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.3s ease;
}

.card-image {
  height: 400px;
  background: linear-gradient(45deg, #f093fb 0%, #f5576c 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 4rem;
}

.photo-placeholder {
  background: rgba(255,255,255,0.3);
  border-radius: 50%;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
}

.card-info {
  padding: 30px;
  flex: 1;
}

.card-info h2 {
  margin: 0 0 10px 0;
  font-size: 1.8rem;
  color: #333;
}

.location {
  color: #666;
  margin: 5px 0;
  font-size: 0.9rem;
}

.bio {
  color: #555;
  line-height: 1.5;
  margin-top: 15px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 30px;
  padding: 30px;
}

.pass-btn, .like-btn {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.pass-btn {
  background: #ff4458;
  color: white;
}

.like-btn {
  background: #66d7d2;
  color: white;
}

.pass-btn:hover, .like-btn:hover {
  transform: scale(1.1);
}

.pass-btn:disabled, .like-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.no-profiles, .loading {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  text-align: center;
}

.reload-btn, .matches-btn-large {
  background: rgba(255,255,255,0.2);
  color: white;
  border: none;
  padding: 15px 30px;
  border-radius: 25px;
  margin-top: 20px;
  cursor: pointer;
  font-size: 16px;
}

.matches-btn-large {
  background: linear-gradient(135deg, #e91e63, #f06292);
  margin-left: 15px;
}

.match-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.match-content {
  background: white;
  padding: 50px;
  border-radius: 20px;
  text-align: center;
  max-width: 400px;
}

.match-content h1 {
  color: #e91e63;
  font-size: 2.5rem;
  margin-bottom: 20px;
}

.match-actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

.continue-btn, .view-matches-btn {
  flex: 1;
  padding: 15px 20px;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 14px;
}

.continue-btn {
  background: #f0f0f0;
  color: #333;
}

.view-matches-btn {
  background: linear-gradient(135deg, #e91e63, #f06292);
  color: white;
}
</style>
