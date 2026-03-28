import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as api from '../api/endpoints';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditPost() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['post', slug],
    queryFn: () => api.getPost(slug),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
  });

  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: () => api.getTags(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const post = data?.data;

  useEffect(() => {
    if (post) {
      if (user && post.author?.id !== user.id) {
        navigate('/');
        return;
      }
      reset({
        title: post.title,
        body: post.body,
        excerpt: post.excerpt || '',
        status: post.status,
        category: post.category?.id || '',
        tags: post.tags?.map((t) => String(t.id)) || [],
      });
    }
  }, [post, user, navigate, reset]);

  const mutation = useMutation({
    mutationFn: (formData) => api.updatePost(slug, formData),
    onSuccess: (res) => {
      toast.success('Post updated!');
      navigate(`/post/${res.data.slug}`);
    },
    onError: (err) => {
      const msg = err.response?.data;
      if (msg && typeof msg === 'object') {
        Object.values(msg).flat().forEach((m) => toast.error(String(m)));
      } else {
        toast.error('Failed to update post');
      }
    },
  });

  const categories = categoriesData?.data?.results ?? categoriesData?.data ?? [];
  const tags = tagsData?.data?.results ?? tagsData?.data ?? [];

  const onSubmit = (data) => {
    const fd = new FormData();
    fd.append('title', data.title);
    fd.append('body', data.body);
    if (data.excerpt) fd.append('excerpt', data.excerpt);
    fd.append('status', data.status);
    if (data.category) fd.append('category', data.category);
    if (data.tags) {
      data.tags.forEach((t) => fd.append('tags', t));
    }
    if (data.featured_image?.[0]) {
      fd.append('featured_image', data.featured_image[0]);
    }
    mutation.mutate(fd);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Post</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            {...register('title', { required: 'Title is required' })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Body</label>
          <textarea
            {...register('body', { required: 'Body is required' })}
            rows={12}
            className="w-full border rounded px-3 py-2"
          />
          {errors.body && <p className="text-red-500 text-sm mt-1">{errors.body.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt (optional)</label>
          <textarea {...register('excerpt')} rows={2} maxLength={300} className="w-full border rounded px-3 py-2" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select {...register('category')} className="w-full border rounded px-3 py-2">
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
          <select {...register('tags')} multiple className="w-full border rounded px-3 py-2 h-32">
            {tags.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Featured Image</label>
          {post?.featured_image && (
            <img src={post.featured_image} alt="" className="w-32 h-20 object-cover rounded mb-2" />
          )}
          <input {...register('featured_image')} type="file" accept="image/*" className="w-full" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select {...register('status')} className="w-full border rounded px-3 py-2">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {mutation.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
