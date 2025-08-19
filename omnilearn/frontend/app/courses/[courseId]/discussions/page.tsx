'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { discussionService } from '../../../../services/discussion.service';
import { Discussion, DiscussionFilters, DiscussionType, DiscussionStatus } from '../../../../types/discussion';
import { DiscussionList } from '../../../../components/discussions/DiscussionList';
import { DiscussionFilters as FiltersComponent } from '../../../../components/discussions/DiscussionFilters';
import { CreateDiscussionModal } from '../../../../components/discussions/CreateDiscussionModal';
import { SearchBar } from '../../../../components/search/SearchBar';
import { Button } from '../../../../components/ui/Button';
import { useAuth } from '../../../../hooks/useAuth';

export default function DiscussionsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const courseId = params.courseId as string;

  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DiscussionFilters>({
    page: 1,
    limit: 20,
    sortBy: 'lastReplyAt',
    sortOrder: 'DESC',
  });
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadDiscussions();
  }, [courseId, filters]);

  const loadDiscussions = async () => {
    try {
      setLoading(true);
      const result = await discussionService.getDiscussions(courseId, filters);
      setDiscussions(result.data);
      setPagination({
        total: result.total,
        totalPages: result.totalPages,
        currentPage: result.page,
      });
    } catch (err) {
      setError('Failed to load discussions');
      console.error('Error loading discussions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: Partial<DiscussionFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: 1, // Reset to first page when filters change
    }));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setFilters(prev => ({
      ...prev,
      search: query,
      page: 1,
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleDiscussionCreated = (newDiscussion: Discussion) => {
    setDiscussions(prev => [newDiscussion, ...prev]);
    setIsCreateModalOpen(false);
  };

  const handleDiscussionClick = (discussionId: string) => {
    router.push(`/courses/${courseId}/discussions/${discussionId}`);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Please log in to view discussions.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Course Discussions</h1>
          <p className="text-gray-600 mt-1">
            Engage with your classmates and instructors
          </p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
        >
          Start Discussion
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <SearchBar
          placeholder="Search discussions..."
          value={searchQuery}
          onSearch={handleSearch}
          className="w-full max-w-md"
        />
      </div>

      {/* Filters */}
      <div className="mb-6">
        <FiltersComponent
          filters={filters}
          onFilterChange={handleFilterChange}
        />
      </div>

      {/* Discussion List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
          <Button
            onClick={loadDiscussions}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </Button>
        </div>
      ) : (
        <DiscussionList
          discussions={discussions}
          onDiscussionClick={handleDiscussionClick}
          currentUserId={user.id}
        />
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <nav className="flex items-center space-x-2">
            <Button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="px-3 py-2 text-sm border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </Button>
            
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter(page => 
                page === 1 || 
                page === pagination.totalPages || 
                Math.abs(page - pagination.currentPage) <= 2
              )
              .map((page, index, array) => (
                <div key={page} className="flex items-center">
                  {index > 0 && array[index - 1] !== page - 1 && (
                    <span className="px-2 text-gray-500">...</span>
                  )}
                  <Button
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-2 text-sm border rounded ${
                      page === pagination.currentPage
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </Button>
                </div>
              ))}
            
            <Button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="px-3 py-2 text-sm border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </Button>
          </nav>
        </div>
      )}

      {/* Create Discussion Modal */}
      <CreateDiscussionModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onDiscussionCreated={handleDiscussionCreated}
        courseId={courseId}
      />
    </div>
  );
}