import api from './api';

/**
 * Send a chat query using RAG
 * @param {Object} queryData - Query data
 * @returns {Promise} Chat response
 */
export const sendChatQuery = async (queryData) => {
  const { question, userId = 'default_user', llm = 'auto', sessionId = null, documentIds = null } = queryData;

  const response = await api.post('/chat/query', {
    question,
    user_id: userId,
    llm,
    session_id: sessionId,
    document_ids: documentIds,
  });

  return response.data;
};

/**
 * Get chat history for a session
 * @param {string} sessionId - Session ID
 * @returns {Promise} Chat history response
 */
export const getChatHistory = async (sessionId) => {
  const response = await api.get(`/chat/history/${sessionId}`);
  return response.data;
};

/**
 * Get all chat sessions for a user
 * @param {string} userId - User ID
 * @returns {Promise} List of chat sessions
 */
export const getUserSessions = async (userId = 'default_user') => {
  const response = await api.get(`/chat/sessions/${userId}`);
  return response.data;
};
