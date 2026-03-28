import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FiTrash2, FiCornerDownRight } from 'react-icons/fi';
import * as api from '../api/endpoints';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';

function Comment({ comment, postId, currentUser }) {
  const [showReply, setShowReply] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const queryClient = useQueryClient();

  const createReply = useMutation({
    mutationFn: (data) => api.createComment(postId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      setReplyBody('');
      setShowReply(false);
      toast.success('Reply posted');
    },
    onError: () => toast.error('Failed to post reply'),
  });

  const removeComment = useMutation({
    mutationFn: () => api.deleteComment(postId, comment.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      toast.success('Comment deleted');
    },
    onError: () => toast.error('Failed to delete comment'),
  });

  const handleReply = (e) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    createReply.mutate({ body: replyBody, parent: comment.id });
  };

  const isOwner = currentUser?.id === comment.author?.id;

  return (
    <div className="border-l-2 border-gray-200 pl-4 mb-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-medium text-sm text-gray-800">{comment.author?.username}</span>
        <span className="text-xs text-gray-400">
          {new Date(comment.created_at).toLocaleDateString()}
        </span>
        {isOwner && (
          <button
            onClick={() => removeComment.mutate()}
            className="text-red-400 hover:text-red-600 ml-auto"
            title="Delete"
          >
            <FiTrash2 size={14} />
          </button>
        )}
      </div>
      <p className="text-gray-700 text-sm mb-2">{comment.body}</p>
      {currentUser && (
        <button
          onClick={() => setShowReply(!showReply)}
          className="text-xs text-blue-600 hover:underline flex items-center gap-1 mb-2"
        >
          <FiCornerDownRight size={12} /> Reply
        </button>
      )}
      {showReply && (
        <form onSubmit={handleReply} className="mb-3 flex gap-2">
          <input
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Write a reply..."
            className="flex-1 border rounded px-2 py-1 text-sm"
          />
          <button
            type="submit"
            disabled={createReply.isPending}
            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
          >
            Post
          </button>
        </form>
      )}
      {comment.replies?.map((reply) => (
        <Comment key={reply.id} comment={reply} postId={postId} currentUser={currentUser} />
      ))}
    </div>
  );
}

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const [body, setBody] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => api.getComments(postId),
  });

  const createComment = useMutation({
    mutationFn: (data) => api.createComment(postId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      setBody('');
      toast.success('Comment posted');
    },
    onError: () => toast.error('Failed to post comment'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    createComment.mutate({ body });
  };

  const comments = data?.data?.results ?? data?.data ?? [];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold mb-4">Comments</h3>
      {user && (
        <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 border rounded px-3 py-2"
          />
          <button
            type="submit"
            disabled={createComment.isPending}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Post
          </button>
        </form>
      )}
      {comments.length === 0 && (
        <p className="text-gray-500 text-sm">No comments yet. Be the first!</p>
      )}
      {comments.map((comment) => (
        <Comment key={comment.id} comment={comment} postId={postId} currentUser={user} />
      ))}
    </div>
  );
}
