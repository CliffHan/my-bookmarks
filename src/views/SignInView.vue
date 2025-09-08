<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { toast } from 'vue-sonner'
import { useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const { allowSignUp, allowAnonymous } = useSessionStore()
const router = useRouter()
const email = ref('')
const password = ref('')

async function handleSignIn() {
  console.log('handleSignIn:', {
    email: email.value,
    password: password.value,
  })
  const signInResult = await authClient.signIn.email({
    email: email.value,
    password: password.value,
    rememberMe: true,
  })
  if (signInResult.error) {
    console.error('Error during sign-in:', signInResult.error)
    toast.error(`Failed to sign in: ${signInResult.error.message}`)
    return
  }
  router.push({ name: 'home' })
  console.log('Sign-in result:', signInResult)
}
</script>

<template>
  <div class="flex items-center justify-center min-h-screen">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle class="text-2xl"> Sign In </CardTitle>
        <CardDescription> Enter your email below to sign in to your account. </CardDescription>
      </CardHeader>
      <CardContent class="grid gap-4">
        <div class="grid gap-2">
          <Label for="email">Email</Label>
          <Input id="email" type="email" placeholder="m@example.com" required v-model="email" />
        </div>
        <div class="grid gap-2">
          <Label for="password">Password</Label>
          <Input id="password" type="password" required v-model="password" />
        </div>
      </CardContent>
      <CardFooter class="flex flex-col">
        <Button class="w-full" @click="handleSignIn"> Sign In </Button>
        <div class="mt-4 text-center text-sm" v-if="allowSignUp">
          Don't have an account?
          <RouterLink :to="{ name: 'sign-up' }" class="underline"> Sign up </RouterLink>
        </div>
        <div class="mt-4 text-center text-sm" v-if="allowAnonymous">
          Just wanna have a look?
          <RouterLink :to="{ name: 'home' }" class="underline"> Go to Home </RouterLink>
        </div>
      </CardFooter>
    </Card>
  </div>
</template>
