/**
 * The only place that calls the API: adds the token, reads JSON and turns an
 * error answer ({ error: true, message }) into an exception with that message.
 */
const TOKEN_KEY = 'iap-token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

async function send(method, path, body, headers = {}) {
  const token = getToken()
  const isFile = body instanceof Blob
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined && !isFile) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined || isFile ? body : JSON.stringify(body),
    })
  } catch {
    throw new Error('The server cannot be reached. Check that the API is running.')
  }
  if (res.ok) return res

  const data = await res.json().catch(() => ({}))
  // The session has expired: App listens to this event and shows the login page.
  if (res.status === 401 && token) window.dispatchEvent(new Event('session-expired'))
  throw new Error(data.message || `The server answered with an error (${res.status})`)
}

const json = async (res) => (res.status === 204 ? null : res.json())

export const api = {
  get: async (path) => json(await send('GET', path)),
  post: async (path, body) => json(await send('POST', path, body)),
  put: async (path, body) => json(await send('PUT', path, body)),
  delete: async (path) => json(await send('DELETE', path)),
}

export async function uploadCv(studentId, file) {
  const path = `/students/${studentId}/cv?fileName=${encodeURIComponent(file.name)}`
  return json(await send('PUT', path, file, { 'Content-Type': 'application/pdf' }))
}

/** The CV route needs the token, so a plain link would not work. */
export async function downloadCv(studentId, fileName) {
  const blob = await (await send('GET', `/students/${studentId}/cv`)).blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName || 'cv.pdf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
