export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig();
    const id = getRouterParam(event, 'id')
  try {
    const data = await $fetch(`${config.public.apiBase}/tasks/${id}`, {
      method: 'DELETE'
    })
    return data
  } catch (error) {
    return error
  }
})
