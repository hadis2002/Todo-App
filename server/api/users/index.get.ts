export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig();
  try {
    const data = await $fetch(`${config.public.apiBase}/users`, {
      method: 'GET'
    })
    return data
  } catch (error) {
    return error
  }
})
