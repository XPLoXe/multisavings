import type { Auth } from 'firebase/auth'
import { initFirebase } from '~/firebase.js'

export default defineNuxtPlugin(() => {
  let auth: Auth | null = null

  try {
    auth = initFirebase(useRuntimeConfig().public).auth
  } catch (error) {
    // useAuth then shows "Sign-in is unavailable" instead of a blank page.
    console.error('Firebase could not start. Check the FIREBASE_* variables:', error)
  }

  return { provide: { auth } }
})
