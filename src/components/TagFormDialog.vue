<script setup>
import { ref, computed, watchEffect } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

const props = defineProps({
  tag: {
    type: Object,
    default: null,
  },
  open: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['update:open', 'submit'])

const formData = ref({ name: '', icon: '' })

const isEditMode = computed(() => !!props.tag)

watchEffect(() => {
  if (props.open) {
    if (isEditMode.value) {
      formData.value = { name: props.tag.name || '', icon: props.tag.icon || '' }
    } else {
      formData.value = { name: '', icon: '' }
    }
  }
})

function handleSubmit() {
  emit('submit', formData.value)
}

function handleClose() {
  emit('update:open', false)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>{{ isEditMode ? 'Edit Tag' : 'Add New Tag' }}</DialogTitle>
        <DialogDescription>
          {{ isEditMode ? 'Change the name or icon of your tag.' : 'Enter the name and optionally an icon for your new tag.' }}
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4 py-4">
        <div class="space-y-2">
          <Label for="tag-form-name">Name</Label>
          <Input id="tag-form-name" v-model="formData.name" @keyup.enter="handleSubmit" placeholder="e.g. Programming" />
        </div>
        <div class="space-y-2">
          <Label for="tag-form-icon">Icon (Optional)</Label>
          <Input id="tag-form-icon" v-model="formData.icon" @keyup.enter="handleSubmit" placeholder="e.g. 🚀" />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="secondary" @click="handleClose">Cancel</Button>
        <Button type="button" @click="handleSubmit">{{ isEditMode ? 'Save changes' : 'Add Tag' }}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
