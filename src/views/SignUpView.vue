<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const router = useRouter()

async function handleSignUp() {
  if (!name.value || !email.value || !password.value) {
    toast.error('Please fill in all fields.')
    return
  }
  if (password.value !== confirmPassword.value) {
    toast.error('Passwords do not match.')
    return
  }

  const signUpResult = await authClient.signUp.email({
    name: name.value,
    email: email.value,
    password: password.value,
  })
  console.log('signUpResult:', signUpResult)
  if (signUpResult.error) {
    console.error('Error during sign-up:', signUpResult.error)
    toast.error(`Failed to sign up: ${signUpResult.error.message}`)
    return
  }
  router.push({ name: 'home' })
}
</script>

<template>
  <div class="flex items-center justify-center min-h-screen">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle class="text-2xl"> Sign Up </CardTitle>
        <CardDescription> Enter your information to create an account. </CardDescription>
      </CardHeader>
      <CardContent class="grid gap-4">
        <div class="grid gap-2">
          <Label for="name">Name</Label>
          <Input id="name" placeholder="Your Name" required v-model="name" />
        </div>
        <div class="grid gap-2">
          <Label for="email">Email</Label>
          <Input id="email" type="email" placeholder="m@example.com" required v-model="email" />
        </div>
        <div class="grid gap-2">
          <Label for="password">Password</Label>
          <Input id="password" type="password" required v-model="password" />
        </div>
        <div class="grid gap-2">
          <Label for="confirm-password">Confirm Password</Label>
          <Input id="confirm-password" type="password" required v-model="confirmPassword" />
        </div>
      </CardContent>
      <CardFooter class="flex flex-col">
        <Button class="w-full" @click="handleSignUp"> Sign Up </Button>
        <div class="mt-4 text-center text-sm">
          Already have an account?
          <RouterLink :to="{ name: 'sign-in' }" class="underline"> Sign in </RouterLink>
        </div>
      </CardFooter>
    </Card>
  </div>
</template>
