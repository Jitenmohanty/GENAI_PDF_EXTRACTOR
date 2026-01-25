import api from './api';

/**
 * Upload a document to the server
 * @param {File} file - The file to upload
 * @param {string} uploadedBy - User identifier
 * @param {Function} onProgress - Progress callback
 * @returns {Promise} Document response
 */
export const uploadDocument = async (file, uploadedBy = 'default_user', onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post(`/documents/upload?uploaded_by=${uploadedBy}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    },
  });

  return response.data;
};

/**
 * Get list of documents with pagination
 * @param {Object} params - Query parameters
 * @returns {Promise} Document list response
 */
export const getDocuments = async (params = {}) => {
  const { uploadedBy, skip = 0, limit = 50 } = params;
  
  const queryParams = new URLSearchParams({
    skip: skip.toString(),
    limit: limit.toString(),
  });

  if (uploadedBy) {
    queryParams.append('uploaded_by', uploadedBy);
  }

  const response = await api.get(`/documents?${queryParams.toString()}`);
  return response.data;
};

/**
 * Get a single document by ID
 * @param {string} documentId - Document ID
 * @returns {Promise} Document response
 */
export const getDocument = async (documentId) => {
  const response = await api.get(`/documents/${documentId}`);
  return response.data;
};

/**
 * Delete a document
 * @param {string} documentId - Document ID
 * @returns {Promise} Delete response
 */
export const deleteDocument = async (documentId) => {
  const response = await api.delete(`/documents/${documentId}`);
  return response.data;
};
