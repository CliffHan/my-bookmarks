<script setup>
import { computed } from 'vue'
import { SidebarMenuButton } from '@/components/ui/sidebar'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    default: null,
  },
  fallback: {
    type: String,
    default: null,
  },
  active: {
    type: Boolean,
    default: false,
  },
})

// defineEmits(['click'])
//     @click="$emit('click')"

const fallbackText = computed(() => {
  if (props.fallback) {
    return props.fallback
  }
  // Ensure name exists and is not empty before getting charAt(0)
  if (props.name && props.name.length > 0) {
    return props.name.charAt(0).toUpperCase()
  }
  return ''
})
</script>

<template>
  <SidebarMenuButton class="w-full justify-start text-base h-11" :class="{ 'font-semibold text-primary': active }">
    <div class="flex items-center gap-4">
      <Avatar class="size-7">
        <AvatarImage v-if="icon" :src="icon" :alt="name" />
        <AvatarFallback>{{ fallbackText }}</AvatarFallback>
      </Avatar>
      <span class="whitespace-nowrap">{{ name }}</span>
    </div>
  </SidebarMenuButton>
</template>
