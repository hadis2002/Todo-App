export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig();
    const id = getRouterParam(event, 'id')
    const body = await readBody(event)
  try {
    const data = await $fetch(`${config.public.apiBase}/tasks/${id}`, {
      method: 'PATCH',
      body: body
    })
    return data
  } catch (error) {
    return error
  }
})
