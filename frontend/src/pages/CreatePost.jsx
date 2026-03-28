import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import * as api from '../api/endpoints';

export default function CreatePost() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { status: 'draft' },
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
  });

  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: () => api.getTags(),
  });

  const mutation = useMutation({
    mutationFn: (formData) => api.createPost(formData),
    onSuccess: (res) => {
      toast.success('Post created!');
      navigate(`/post/${res.data.slug}`);
    },
    onError: (err) => {
      const msg = err.response?.data;
      if (msg && typeof msg === 'object') {
        Object.values(msg).flat().forEach((m) => toast.error(String(m)));
      } else {
        toast.error('Failed to create post');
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

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Create New Post</h1>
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
          <textarea
            {...register('excerpt')}
            rows={2}
            maxLength={300}
            className="w-full border rounded px-3 py-2"
          />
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
          <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Featured Image</label>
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
          {mutation.isPending ? 'Creating...' : 'Create Post'}
        </button>
      </form>
    </div>
  );
}
