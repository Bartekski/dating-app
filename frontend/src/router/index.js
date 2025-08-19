import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import SwipeView from '../views/SwipeView.vue'
import MatchesView from '../views/MatchesView.vue'
import ChatView from '../views/ChatView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView
    },
    {
      path: '/login',
      name: 'login-page',
      component: LoginView
    },
    {
      path: '/swipe',
      name: 'swipe',
      component: SwipeView
    },
    {
      path: '/matches',
      name: 'matches',
      component: MatchesView
    },
    {
      path: '/chat/:matchId',
      name: 'chat',
      component: ChatView
    }
  ]
})

// Check if user is logged in
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  if (to.name !== 'login' && to.name !== 'login-page' && !token) {
    next({ name: 'login' })
  } else {
    next()
  }
})

export default router
