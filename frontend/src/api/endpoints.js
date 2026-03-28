import api from './axiosClient';

export const login = (credentials) => api.post('/auth/login/', credentials);
export const register = (data) => api.post('/auth/register/', data);
export const refreshToken = (refresh) => api.post('/auth/refresh/', { refresh });
export const getMe = () => api.get('/auth/me/');
export const updateMe = (data) => api.patch('/auth/me/', data, {
  headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
});

export const getPosts = (params) => api.get('/posts/', { params });
export const getPost = (slug) => api.get(`/posts/${slug}/`);
export const createPost = (data) => api.post('/posts/', data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const updatePost = (slug, data) => api.patch(`/posts/${slug}/`, data, {
  headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
});
export const deletePost = (slug) => api.delete(`/posts/${slug}/`);

export const getComments = (postId) => api.get(`/posts/${postId}/comments/`);
export const createComment = (postId, data) => api.post(`/posts/${postId}/comments/`, data);
export const deleteComment = (postId, commentId) =>
  api.delete(`/posts/${postId}/comments/${commentId}/`);

export const getCategories = () => api.get('/categories/');
export const getTags = () => api.get('/tags/');
