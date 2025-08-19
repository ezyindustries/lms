'use client';

import { DiscussionFilters as FilterType, DiscussionType, DiscussionStatus } from '../../types/discussion';

interface DiscussionFiltersProps {
  filters: FilterType;
  onFilterChange: (filters: Partial<FilterType>) => void;
}

export function DiscussionFilters({ filters, onFilterChange }: DiscussionFiltersProps) {
  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: DiscussionType.DISCUSSION, label: '💬 Discussion' },
    { value: DiscussionType.QUESTION, label: '❓ Question' },
    { value: DiscussionType.ANNOUNCEMENT, label: '📢 Announcement' },
    { value: DiscussionType.RESOURCE, label: '📎 Resource' },
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: DiscussionStatus.OPEN, label: 'Open' },
    { value: DiscussionStatus.RESOLVED, label: 'Resolved' },
    { value: DiscussionStatus.CLOSED, label: 'Closed' },
  ];

  const sortOptions = [
    { value: 'lastReplyAt', label: 'Last Activity' },
    { value: 'createdAt', label: 'Date Created' },
    { value: 'replyCount', label: 'Most Replies' },
    { value: 'likeCount', label: 'Most Liked' },
    { value: 'viewCount', label: 'Most Viewed' },
  ];

  const quickFilters = [
    {
      key: 'isPinned',
      label: '📌 Pinned',
      value: true,
      active: filters.isPinned === true,
    },
    {
      key: 'unanswered',
      label: '❓ Unanswered',
      value: true,
      active: filters.unanswered === true,
    },
    {
      key: 'hasAcceptedAnswer',
      label: '✅ Resolved',
      value: true,
      active: filters.hasAcceptedAnswer === true,
    },
    {
      key: 'myDiscussions',
      label: '👤 My Posts',
      value: true,
      active: filters.myDiscussions === true,
    },
  ];

  const handleQuickFilter = (key: string, value: any) => {
    const currentValue = (filters as any)[key];
    const newValue = currentValue === value ? undefined : value;
    onFilterChange({ [key]: newValue });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      {/* Quick Filters */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3">Quick Filters</h3>
        <div className="flex flex-wrap gap-2">
          {quickFilters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => handleQuickFilter(filter.key, filter.value)}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                filter.active
                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Type Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <select
            value={filters.type || ''}
            onChange={(e) => onFilterChange({ type: e.target.value as DiscussionType || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {typeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={filters.status || ''}
            onChange={(e) => onFilterChange({ status: e.target.value as DiscussionStatus || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sort By
          </label>
          <select
            value={filters.sortBy || 'lastReplyAt'}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Order */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Order
          </label>
          <select
            value={filters.sortOrder || 'DESC'}
            onChange={(e) => onFilterChange({ sortOrder: e.target.value as 'ASC' | 'DESC' })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="DESC">Newest First</option>
            <option value="ASC">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Clear Filters */}
      <div className="flex justify-end">
        <button
          onClick={() => onFilterChange({
            type: undefined,
            status: undefined,
            isPinned: undefined,
            unanswered: undefined,
            hasAcceptedAnswer: undefined,
            myDiscussions: undefined,
            search: undefined,
            tags: undefined,
            sortBy: 'lastReplyAt',
            sortOrder: 'DESC',
          })}
          className="text-sm text-gray-600 hover:text-gray-800"
        >
          Clear All Filters
        </button>
      </div>
    </div>
  );
}