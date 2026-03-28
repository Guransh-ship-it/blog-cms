import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import * as api from '../api/endpoints';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const tag = searchParams.get('tag') || '';

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['posts', page, search, category, tag],
    queryFn: () =>
      api.getPosts({
        page,
        search: search || undefined,
        category: category || undefined,
        tag: tag || undefined,
        status: 'published',
      }),
  });

  const posts = data?.data?.results ?? [];
  const totalPages = data?.data?.count ? Math.ceil(data.data.count / 10) : 1;
  const categories = categoriesData?.data?.results ?? categoriesData?.data ?? [];

  const setFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('category', '')}
          className={`px-3 py-1 rounded-full text-sm ${
            !category ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter('category', cat.slug)}
            className={`px-3 py-1 rounded-full text-sm ${
              category === cat.slug
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {cat.name} ({cat.post_count})
          </button>
        ))}
      </div>

      {search && (
        <div className="mb-4 text-sm text-gray-600">
          Showing results for "<strong>{search}</strong>"
          <button
            onClick={() => setFilter('search', '')}
            className="ml-2 text-blue-600 hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner />
      ) : posts.length === 0 ? (
        <p className="text-center text-gray-500 py-12">No posts found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(p) => {
          const params = new URLSearchParams(searchParams);
          params.set('page', p);
          setSearchParams(params);
        }}
      />
    </div>
  );
}
