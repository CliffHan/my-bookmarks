<template>
  <div class="flex items-center justify-center min-h-screen">
    <div class="flex flex-col gap-2 items-center">
      <LoaderCircle class="animate-spin" />
      <p>Loading...</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { LoaderCircle } from 'lucide-vue-next'

onMounted(async () => {
  const appStore = useAppStore()
  const router = useRouter()
  const route = useRoute()

  await appStore.initialize()
  const redirectPath = route.query.redirect || '/'
  router.replace(redirectPath)
})
</script>
