import React from 'react';
import {
  GraduationCap,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { GROUP_FILTERS } from '../../shared/constants/grading.constants';

const GradingFilterToolbar = ({
  search,
  setSearch,
  selectedGroup,
  setSelectedGroup,
  filteredCount,
  totalCount,
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
  viewMode,
  setViewMode,
}) => {
  const viewButtonClass = (active) =>
    `flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
      active
        ? 'bg-blue-600 text-white shadow-2xs'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 font-khmer shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
        <label className="relative block w-full shrink-0 lg:w-72 xl:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="ស្វែងរកនិទ្ទេស..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-9 text-xs text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCurrentPage(1);
              }}
              aria-label="សម្អាតការស្វែងរក"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>

        {/* Group Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
          {GROUP_FILTERS.map((group) => {
            const active = selectedGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => {
                  setSelectedGroup(group.id);
                  setCurrentPage(1);
                }}
                aria-pressed={active}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls Row */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-3.5 text-xs text-gray-500">
        <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-gray-600">
          <GraduationCap className="h-4 w-4 text-blue-600" />
          បង្ហាញ {filteredCount} ក្នុងចំណោម {totalCount} និទ្ទេស
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5">
            <List className="h-4 w-4 text-blue-600" />
            <select
              value={itemsPerPage === Infinity ? 'all' : itemsPerPage}
              onChange={(event) => {
                setItemsPerPage(
                  event.target.value === 'all' ? Infinity : Number(event.target.value)
                );
                setCurrentPage(1);
              }}
              aria-label="ចំនួននិទ្ទេសក្នុងមួយទំព័រ"
              className="cursor-pointer bg-transparent text-xs font-medium text-gray-700 outline-none"
            >
              <option value="10">បង្ហាញ ១០</option>
              <option value="50">បង្ហាញ ៥០</option>
              <option value="all">បង្ហាញទាំងអស់</option>
            </select>
          </label>

          <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={viewButtonClass(viewMode === 'table')}
            >
              <List className="h-3.5 w-3.5" />
              តារាង
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              className={viewButtonClass(viewMode === 'cards')}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              កាត
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GradingFilterToolbar;