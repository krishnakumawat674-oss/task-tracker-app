const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(path, {method = 'GET', body, token} = {}) {
    const headers = {'Content-Type' : 'application/json'}
    if(token) {
        headers.Authorization = `Bearer ${token}`
    }
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body : body ? JSON.stringify(body) : undefined
    })

   const data = await response.json()
   if(!response.ok) {
    throw new Error(data.message || 'Something went wrong')
   }
   return data;
}

export const api = {
    login : (email, password) => request('/auth/login', {method: 'POST', body : {email, password}}),
    register : (name, email, password) => request('/auth/register', {method: 'POST', body : {name, email, password}}),
    getBoards : (token) => request('/boards', {token}),
    createBoard : (title, token) => request('/boards', {method: 'POST', body : {title}, token}),
    deleteBoard : (boardId, token) => request(`/boards/${boardId}`, {method: 'DELETE', token}),
    getTasks : (boardId, token) => request(`/boards/${boardId}/tasks`, {token}),
    createTask : (boardId, body, token) => request(`/boards/${boardId}/tasks`, {method : 'POST', body, token}),
    updateTask : (boardId, taskId, body, token) => request(`/boards/${boardId}/tasks/${taskId}`, {method : 'PATCH', body, token}),
    deleteTask : (boardId, taskId, token) => request(`/boards/${boardId}/tasks/${taskId}`, {method : 'DELETE', token})
}

