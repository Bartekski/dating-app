<template>
  <div class="login-container">
    <div class="login-card">
      <div class="logo">
        <h1>💕 LoveConnect</h1>
        <p>Find your perfect match</p>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <input 
            v-model="email" 
            type="email" 
            placeholder="Email"
            required
          />
        </div>

        <div class="form-group">
          <input 
            v-model="password" 
            type="password" 
            placeholder="Password"
            required
          />
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>

      <div class="register-link">
        <p>Don't have an account? 
          <a href="#" @click="showRegister = !showRegister">Sign up</a>
        </p>
      </div>

      <!-- Register Form -->
      <form v-if="showRegister" @submit.prevent="handleRegister" class="register-form">
        <h3>Create Account</h3>
        
        <div class="form-group">
          <input v-model="registerData.firstName" type="text" placeholder="First Name" required />
        </div>
        
        <div class="form-group">
          <input v-model="registerData.email" type="email" placeholder="Email" required />
        </div>
        
        <div class="form-group">
          <input v-model="registerData.password" type="password" placeholder="Password" required />
        </div>
        
        <div class="form-group">
          <input v-model="registerData.age" type="number" placeholder="Age" min="18" max="100" required />
        </div>
        
        <div class="form-group">
          <select v-model="registerData.gender" required>
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div class="form-group">
          <textarea v-model="registerData.bio" placeholder="Tell us about yourself..."></textarea>
        </div>
        
        <button type="submit" class="register-btn" :disabled="loading">
          {{ loading ? 'Creating...' : 'Create Account' }}
        </button>
      </form>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authAPI } from '../services/api'

const router = useRouter()

// Login form data  
const email = ref('')
const password = ref('')

// Register form data
const registerData = ref({
  firstName: '',
  email: '',
  password: '',
  age: '',
  gender: '',
  bio: ''
})

// UI state
const loading = ref(false)
const error = ref('')
const showRegister = ref(false)

// Handle login
const handleSubmit = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await authAPI.login({
      email: email.value,
      password: password.value
    })
    
    // Store token and user data
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))
    
    // Redirect to swipe page
    router.push('/swipe')
    
  } catch (err) {
    error.value = err.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}

// Handle registration
const handleRegister = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await authAPI.register(registerData.value)
    
    // Store token and user data
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.user))
    
    // Redirect to swipe page
    router.push('/swipe')
    
  } catch (err) {
    error.value = err.response?.data?.message || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
}

.logo {
  text-align: center;
  margin-bottom: 30px;
}

.logo h1 {
  color: #e91e63;
  font-size: 2.5rem;
  margin: 0;
  font-weight: bold;
}

.logo p {
  color: #666;
  margin: 5px 0 0 0;
}

.form-group {
  margin-bottom: 20px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 15px;
  border: 2px solid #f0f0f0;
  border-radius: 10px;
  font-size: 16px;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #e91e63;
}

.form-group textarea {
  height: 80px;
  resize: vertical;
}

.login-btn,
.register-btn {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #e91e63, #f06292);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.3s;
}

.login-btn:hover,
.register-btn:hover {
  transform: translateY(-2px);
}

.login-btn:disabled,
.register-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.register-link {
  text-align: center;
  margin-top: 20px;
}

.register-link a {
  color: #e91e63;
  text-decoration: none;
  font-weight: bold;
}

.register-form {
  border-top: 2px solid #f0f0f0;
  margin-top: 20px;
  padding-top: 20px;
}

.register-form h3 {
  text-align: center;
  color: #e91e63;
  margin-bottom: 20px;
}

.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 10px;
  border-radius: 5px;
  margin-top: 15px;
  text-align: center;
}
</style>
