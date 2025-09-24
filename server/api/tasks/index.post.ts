export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig();
    const body = await readBody(event)
  try {
    const data = await $fetch(`${config.public.apiBase}/tasks`, {
      method: 'POST',
      body: body
    })
    return data
  } catch (error) {
    return error
  }
})
