import { Link } from 'react-router-dom';
import { FiMessageSquare } from 'react-icons/fi';

export default function PostCard({ post }) {
  return (
    <Link
      to={`/post/${post.slug}`}
      className="block bg-white rounded-lg shadow hover:shadow-md transition overflow-hidden"
    >
      {post.featured_image ? (
        <img
          src={post.featured_image}
          alt={post.title}
          className="w-full h-48 object-cover"
        />
      ) : (
        <div className="w-full h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-400 text-4xl font-bold">
          {post.title[0]}
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2 text-sm text-gray-500">
          {post.category && (
            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-medium">
              {post.category.name}
            </span>
          )}
          <span>{new Date(post.created_at).toLocaleDateString()}</span>
        </div>
        <h2 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">{post.title}</h2>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{post.excerpt}</p>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-2">
            {post.author?.avatar ? (
              <img src={post.author.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs text-white font-bold">
                {post.author?.username?.[0]?.toUpperCase()}
              </div>
            )}
            <span>{post.author?.username}</span>
          </div>
          <div className="flex items-center gap-1">
            <FiMessageSquare size={14} />
            <span>{post.comment_count || 0}</span>
          </div>
        </div>
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {post.tags.map((tag) => (
              <span key={tag.id} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
