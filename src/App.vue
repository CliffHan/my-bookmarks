<script setup>
import { RouterView } from 'vue-router'
import { Toaster } from '@/components/ui/sonner'
import 'vue-sonner/style.css' // vue-sonner v2 requires this import

// import { authClient } from './lib/auth-client'

// call use session as an early hook
// const session = authClient.useSession()

// sign in/out according to current session state
// const getName = async () => {
//   if (session.value.data) {
//     await authClient.signOut()
//     return
//   }
//   await authClient.signIn.email({
//     email: 'test@example.com',
//     password: '12345678',
//     rememberMe: true,
//   })
// }
</script>

<template>
  <div class="container mx-auto">
    <Toaster />
    <RouterView />
  </div>
</template>

<style scoped></style>
