import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import ky from 'ky'

export const useBookmarksStore = defineStore('bookmarks', () => {
  // --- State ---
  const fetchedBookmarks = ref([])
  const tags = ref([])
  const selectedTagId = ref(null) // null or a tag id
  const tagAll = { id: null, name: 'All' }
  const publicOnly = ref(true)
  const isLoading = ref(false)
  const error = ref(null)

  // --- Helper for actions with loading/error handling ---
  async function _withLoadingAndErrorHandling(actionFn) {
    isLoading.value = true
    error.value = null
    try {
      await actionFn()
    } catch (e) {
      error.value = e.message
      throw e // Re-throw to allow components to catch it
    } finally {
      isLoading.value = false
    }
  }

  // --- Actions ---
  async function fetchData() {
    await _withLoadingAndErrorHandling(async () => {
      const data = await ky('/api/bookmarks').json()
      console.log('Fetched bookmarks data:', data)
      fetchedBookmarks.value = data.bookmarks || []
      tags.value = data.tags || []
      selectedTagId.value = null // Reset selection
    })
  }

  async function addBookmark(bookmarkData) {
    await _withLoadingAndErrorHandling(async () => {
      const newBookmark = await ky.post('/api/bookmarks', { json: bookmarkData }).json()
      fetchedBookmarks.value.unshift(newBookmark) // Add to the top of the list
      await fetchTags() // Re-fetch tags as new ones might have been created
    })
  }

  async function updateBookmark(bookmarkId, bookmarkData) {
    await _withLoadingAndErrorHandling(async () => {
      const updatedBookmark = await ky.put(`/api/bookmarks/${bookmarkId}`, { json: bookmarkData }).json()
      const index = fetchedBookmarks.value.findIndex((bm) => bm.id === bookmarkId)
      if (index !== -1) {
        fetchedBookmarks.value[index] = updatedBookmark
      }
      await fetchTags() // Re-fetch tags as new ones might have been created
    })
  }

  async function deleteBookmark(bookmarkId) {
    await _withLoadingAndErrorHandling(async () => {
      await ky.delete(`/api/bookmarks/${bookmarkId}`)
      fetchedBookmarks.value = fetchedBookmarks.value.filter((bm) => bm.id !== bookmarkId)
    })
  }

  async function fetchTags() {
    await _withLoadingAndErrorHandling(async () => {
      const fetchedTags = await ky('/api/tags').json()
      tags.value = fetchedTags
    })
  }

  // Note: Explicit tag creation (POST /api/tags) is not supported by the current API design.
  // Tags are implicitly created when added to a bookmark via addBookmark or updateBookmark.
  async function addTag(tagData) {
    await _withLoadingAndErrorHandling(async () => {
      const newTag = await ky.post('/api/tags', { json: tagData }).json()
      tags.value.unshift(newTag) // Add to the top of the list
    })
  }

  async function updateTag(tagId, tagData) {
    await _withLoadingAndErrorHandling(async () => {
      const updatedTag = await ky.put(`/api/tags/${tagId}`, { json: tagData }).json()
      const index = tags.value.findIndex((t) => t.id === tagId)
      if (index !== -1) {
        tags.value[index] = updatedTag
      }
    })
  }

  async function deleteTag(tagId) {
    await _withLoadingAndErrorHandling(async () => {
      await ky.delete(`/api/tags/${tagId}`)
      tags.value = tags.value.filter((t) => t.id !== tagId)
    })
  }

  function selectTag(tagId) {
    selectedTagId.value = tagId
  }

  function setPublicOnly(value) {
    publicOnly.value = value
  }

  // --- Getters ---
  const filteredBookmarks = computed(() => {
    if (selectedTagId.value === null) {
      if (publicOnly.value) {
        return fetchedBookmarks.value.filter((bm) => bm.isPublic)
      }
      return fetchedBookmarks.value
    }
    return fetchedBookmarks.value.filter(
      (bm) => bm.tags.includes(selectedTagId.value) && (!publicOnly.value || bm.isPublic)
    )
  })

  return {
    // State
    tags,
    tagAll,
    selectedTagId,
    publicOnly,
    isLoading,
    error,
    // Getters
    filteredBookmarks,
    // Actions
    fetchData,
    selectTag,
    setPublicOnly,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    fetchTags,
    addTag,
    updateTag,
    deleteTag,
  }
})
