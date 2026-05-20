import API from './api'

export const chatService = {
  sendMessage: ({ message, sessionId, history }) => API.post('/chat/message', {
    message,
    sessionId,
    history
  }, {
    timeout: 30000
  }),
  getHistory: (sessionId) => API.get('/chat/history', {
    headers: { 'x-chat-session-id': sessionId }
  }),
  clearHistory: (sessionId) => API.delete('/chat/history', {
    headers: { 'x-chat-session-id': sessionId }
  })
}

export default chatService
