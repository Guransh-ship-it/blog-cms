import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import * as api from '../api/endpoints';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || '');

  const { data, isLoading } = useQuery({
    queryKey: ['posts', 'mine'],
    queryFn: () => api.getPosts({ author: user?.username }),
  });

  const updateProfile = useMutation({
    mutationFn: (formData) => api.updateMe(formData),
    onSuccess: () => {
      refreshUser();
      setEditing(false);
      toast.success('Profile updated');
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const deletePost = useMutation({
    mutationFn: (slug) => api.deletePost(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'mine'] });
      toast.success('Post deleted');
    },
    onError: () => toast.error('Failed to delete post'),
  });

  const handleProfileSave = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('bio', bio);
    const avatarInput = document.getElementById('avatar-input');
    if (avatarInput?.files?.[0]) {
      fd.append('avatar', avatarInput.files[0]);
    }
    updateProfile.mutate(fd);
  };

  const posts = data?.data?.results ?? [];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex items-center gap-4 mb-4">
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold">
              {user?.username?.[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold">{user?.username}</h1>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="ml-auto text-blue-600 hover:text-blue-800 text-sm"
          >
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleProfileSave} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={500}
                rows={3}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Avatar</label>
              <input id="avatar-input" type="file" accept="image/*" />
            </div>
            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {updateProfile.isPending ? 'Saving...' : 'Save'}
            </button>
          </form>
        ) : (
          <p className="text-gray-700">{user?.bio || 'No bio yet.'}</p>
        )}
      </div>

      <h2 className="text-xl font-bold mb-4">My Posts</h2>
      {isLoading ? (
        <LoadingSpinner />
      ) : posts.length === 0 ? (
        <p className="text-gray-500">
          You haven't written any posts yet.{' '}
          <Link to="/create" className="text-blue-600 hover:underline">Create one!</Link>
        </p>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
              <div>
                <Link to={`/post/${post.slug}`} className="font-medium text-gray-800 hover:text-blue-600">
                  {post.title}
                </Link>
                <div className="text-xs text-gray-500 mt-1">
                  <span className={post.status === 'published' ? 'text-green-600' : 'text-yellow-600'}>
                    {post.status}
                  </span>
                  {' '}&middot;{' '}
                  {new Date(post.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="flex gap-3">
                <Link to={`/edit/${post.slug}`} className="text-blue-600 hover:text-blue-800">
                  <FiEdit2 size={18} />
                </Link>
                <button
                  onClick={() => {
                    if (window.confirm('Delete this post?')) deletePost.mutate(post.slug);
                  }}
                  className="text-red-600 hover:text-red-800"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
