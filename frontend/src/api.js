
const API =
  import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  })

  const responseText = await response.text()

  if (!response.ok) {
    console.error('API Error:', {
      url: `${API}${path}`,
      method: options.method || 'GET',
      status: response.status,
      response: responseText
    })

    throw new Error(
      responseText || `Request failed (${response.status})`
    )
  }

  if (response.status === 204 || !responseText) {
    return null
  }

  return JSON.parse(responseText)
}

// Food APIs
export const getFoods = () => request('/foods')

export const createFood = data =>
  request('/foods', {
    method: 'POST',
    body: JSON.stringify(data)
  })

export const updateFood = (id, data) =>
  request(`/foods/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })

export const deleteFood = id =>
  request(`/foods/${id}`, {
    method: 'DELETE'
  })

// Order APIs
export const getOrders = () => request('/orders')

export const placeOrder = data =>
  request('/orders', {
    method: 'POST',
    body: JSON.stringify(data)
  })

export const updateOrderStatus = (id, status) =>
  request(`/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  })

// AI recommendation API
export const recommend = prompt =>
  request('/ai/recommend', {
    method: 'POST',
    body: JSON.stringify({ prompt })
  })

// Admin dashboard API
export const getAdminDashboard = () =>
  request('/admin/dashboard')
