import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

let currentApiKey = '';

export const initializeSDK = (apiKey) => {
  currentApiKey = apiKey;
};

const getHeaders = () => {
  const headers = {
    'X-API-Key': currentApiKey,
    'Content-Type': 'application/json'
  };
  const token = localStorage.getItem('access_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const getTheme = async (apiKey) => {
  const response = await axios.get(`${API_BASE_URL}/companies/theme`, {
    headers: { 'X-API-Key': apiKey }
  });
  return response.data;
};

export const updateTheme = async (apiKey, themeDTO) => {
  const response = await axios.post(`${API_BASE_URL}/companies/theme`, themeDTO, {
    headers: { 'X-API-Key': apiKey }
  });
  return response.data;
};

export const login = async (credentials) => {
  const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials, {
    headers: { 'X-API-Key': currentApiKey }
  });
  return response.data;
};

export const register = async (userData) => {
  const response = await axios.post(`${API_BASE_URL}/auth/register`, userData, {
    headers: { 'X-API-Key': currentApiKey }
  });
  return response.data;
};

export const getFeed = async (externalId, page = 0, size = 10) => {
  const params = { page, size };
  if (externalId) params.externalId = externalId;
  
  const response = await axios.get(`${API_BASE_URL}/posts/feed`, {
    headers: getHeaders(),
    params
  });
  return response.data;
};

export const getPost = async (postId) => {
  const response = await axios.get(`${API_BASE_URL}/posts/${postId}`, {
    headers: getHeaders()
  });
  return response.data;
};

export const createPost = async (postData, files) => {
  const formData = new FormData();
  formData.append('post', new Blob([JSON.stringify(postData)], { type: 'application/json' }));
  
  if (files) {
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
  }

  // 必须确保包含 X-API-Key 和 Authorization
  const headers = getHeaders();
  // 注意：不要在这里手动设置 Content-Type 为 multipart/form-data，
  // 让 axios 自动生成包含 boundary 的 header，但要保留其他头。
  const requestHeaders = { ...headers };
  delete requestHeaders['Content-Type']; 

  const response = await axios.post(`${API_BASE_URL}/posts`, formData, {
    headers: requestHeaders
  });
  return response.data;
};

export const deletePost = async (postId) => {
  const response = await axios.delete(`${API_BASE_URL}/posts/${postId}`, {
    headers: getHeaders()
  });
  return response.data;
};

export const getComments = async (postId) => {
  const response = await axios.get(`${API_BASE_URL}/comments/post/${postId}`, {
    headers: getHeaders()
  });
  return response.data;
};

export const addComment = async (postId, content, parentCommentId = null, files = null) => {
  const formData = new FormData();
  // 确保字段名与后端 AddCommentRequest.java 严格一致
  formData.append('content', content || '');
  if (parentCommentId !== null && parentCommentId !== undefined) {
    formData.append('parentCommentId', parentCommentId.toString());
  }
  
  if (files && files.length > 0) {
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
  }

  const headers = getHeaders();
  const requestHeaders = { ...headers };
  // 必须删除 Content-Type，让浏览器自动设置带有 boundary 的 multipart/form-data
  delete requestHeaders['Content-Type'];

  try {
    const response = await axios.post(`${API_BASE_URL}/comments/post/${postId}`, 
      formData, 
      { headers: requestHeaders }
    );
    return response.data;
  } catch (error) {
    console.error('Add comment error details:', error.response?.data);
    throw error;
  }
};

export const deleteComment = async (commentId) => {
  const response = await axios.delete(`${API_BASE_URL}/comments/${commentId}`, {
    headers: getHeaders()
  });
  return response.data;
};

export const togglePostLike = async (postId) => {
  const response = await axios.post(`${API_BASE_URL}/posts/${postId}/like`, {}, {
    headers: getHeaders()
  });
  return response.data;
};

export const toggleCommentLike = async (commentId) => {
  const response = await axios.post(`${API_BASE_URL}/comments/${commentId}/like`, {}, {
    headers: getHeaders()
  });
  return response.data;
};

export const updateProfile = async (formData) => {
  const headers = getHeaders();
  const requestHeaders = { ...headers };
  delete requestHeaders['Content-Type'];

  const response = await axios.post(`${API_BASE_URL}/auth/profile`, formData, {
    headers: requestHeaders
  });
  return response.data;
};

export const createCompany = async (adminSecret, payload) => {
  const response = await axios.post(`${API_BASE_URL}/companies/create`, payload, {
    headers: {
      'Content-Type': 'application/json',
      'X-Platform-Admin-Secret': adminSecret
    }
  });
  return response.data;
};

export const devCreateCompany = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/companies/dev-create`, payload, {
    headers: {
      'Content-Type': 'application/json'
    }
  });
  return response.data;
};

export const getMediaUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  // API_BASE_URL is 'http://localhost:8080/api'
  // path is '/api/uploads/...'
  // We need to avoid double /api
  const serverUrl = API_BASE_URL.replace('/api', '');
  return `${serverUrl}${path}`;
};
export const getAdminStats = async () => {
  const response = await axios.get(`${API_BASE_URL}/admin/stats`, {
    headers: getHeaders()
  });
  return response.data;
};

export const getDailyStats = async (startDate, endDate) => {
  const response = await axios.get(`${API_BASE_URL}/admin/stats/daily`, {
    headers: getHeaders(),
    params: { startDate, endDate }
  });
  return response.data;
};

export const deletePostAdmin = async (postId) => {
  const response = await axios.delete(`${API_BASE_URL}/admin/posts/${postId}`, {
    headers: getHeaders()
  });
  return response.data;
};

export const getRecentPosts = async () => {
  const response = await axios.get(`${API_BASE_URL}/admin/posts/recent`, {
    headers: getHeaders()
  });
  return response.data;
};

export const getRecentComments = async () => {
  const response = await axios.get(`${API_BASE_URL}/admin/comments/recent`, {
    headers: getHeaders()
  });
  return response.data;
};

export const getTodayPosts = async () => {
  const response = await axios.get(`${API_BASE_URL}/admin/posts/today`, {
    headers: getHeaders()
  });
  return response.data;
};

export const getTodayComments = async () => {
  const response = await axios.get(`${API_BASE_URL}/admin/comments/today`, {
    headers: getHeaders()
  });
  return response.data;
};

export const getTodayUsers = async () => {
  const response = await axios.get(`${API_BASE_URL}/admin/users/today`, {
    headers: getHeaders()
  });
  return response.data;
};

export const deleteCommentAdmin = async (commentId) => {
  const response = await axios.delete(`${API_BASE_URL}/admin/comments/${commentId}`, {
    headers: getHeaders()
  });
  return response.data;
};
