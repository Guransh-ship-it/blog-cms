import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import * as api from '../api/endpoints';
import useAuth from '../hooks/useAuth';
import CommentSection from '../components/CommentSection';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['post', slug],
    queryFn: () => api.getPost(slug),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.deletePost(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success('Post deleted');
      navigate('/');
    },
    onError: () => toast.error('Failed to delete post'),
  });

  if (isLoading) return <LoadingSpinner />;
  if (error) return <p className="text-center text-red-500 py-12">Post not found.</p>;

  const post = data.data;
  const isAuthor = user?.id === post.author?.id;

  return (
    <article className="max-w-3xl mx-auto">
      {post.featured_image && (
        <img
          src={post.featured_image}
          alt={post.title}
          className="w-full max-h-96 object-cover rounded-lg mb-6"
        />
      )}

      <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
        {post.category && (
          <Link
            to={`/?category=${post.category.slug}`}
            className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-medium hover:bg-blue-200"
          >
            {post.category.name}
          </Link>
        )}
        <span>{new Date(post.created_at).toLocaleDateString()}</span>
        {post.status === 'draft' && (
          <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded text-xs font-medium">
            Draft
          </span>
        )}
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>

      <div className="flex items-center gap-3 mb-6">
        {post.author?.avatar ? (
          <img src={post.author.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold">
            {post.author?.username?.[0]?.toUpperCase()}
          </div>
        )}
        <div>
          <p className="font-medium text-gray-800">{post.author?.username}</p>
          <p className="text-xs text-gray-500">{post.author?.bio?.slice(0, 60)}</p>
        </div>
        {isAuthor && (
          <div className="ml-auto flex gap-2">
            <Link
              to={`/edit/${post.slug}`}
              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
            >
              <FiEdit2 size={16} /> Edit
            </Link>
            <button
              onClick={() => {
                if (window.confirm('Delete this post?')) deleteMutation.mutate();
              }}
              className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm"
            >
              <FiTrash2 size={16} /> Delete
            </button>
          </div>
        )}
      </div>

      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-6">
          {post.tags.map((tag) => (
            <Link
              key={tag.id}
              to={`/?tag=${tag.slug}`}
              className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs hover:bg-gray-200"
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      <div className="prose max-w-none text-gray-800 leading-relaxed whitespace-pre-wrap">
        {post.body}
      </div>

      <hr className="my-8" />
      <CommentSection postId={post.id} />
    </article>
  );
}
