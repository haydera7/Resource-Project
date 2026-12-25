'use client';

import { useState } from 'react';
import {
  AsyncSearchSelect,
  AsyncSelectOption,
} from '@/components/common/async-search-select';
import { useCoursesQuery } from '@/hooks/use-academic';
import { CourseItem } from '@/types/academic';

export interface CourseAsyncSelectProps {
  value: string;
  onChange: (value: string) => void;
  onCourseSelect?: (course: CourseItem | undefined) => void;
  departmentId?: string;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  selectedLabel?: string;
}

export function CourseAsyncSelect({
  value,
  onChange,
  onCourseSelect,
  departmentId,
  placeholder = 'Select a course...',
  disabled = false,
  clearable = true,
  selectedLabel,
}: CourseAsyncSelectProps) {
  const [search, setSearch] = useState('');
  const isEnabled = !disabled && Boolean(departmentId);

  const coursesQuery = useCoursesQuery(
    {
      page: 1,
      limit: 50,
      departmentId: departmentId || undefined,
      search: search || undefined,
    },
    isEnabled,
  );

  const courses = coursesQuery.data?.data ?? [];
  const options: AsyncSelectOption[] = courses.map((c) => ({
    value: c.id,
    label: `${c.code} - ${c.name}`,
  }));

  const handleChange = (nextId: string) => {
    onChange(nextId);
    if (onCourseSelect) {
      const matched = courses.find((c) => c.id === nextId);
      onCourseSelect(matched);
    }
  };

  return (
    <AsyncSearchSelect
      value={value}
      onChange={handleChange}
      options={options}
      isLoading={isEnabled && coursesQuery.isLoading}
      isError={isEnabled && coursesQuery.isError}
      onRetry={() => void coursesQuery.refetch()}
      onSearchChange={setSearch}
      placeholder={
        departmentId ? placeholder : 'Select a department first...'
      }
      emptyMessage="No courses found"
      disabled={disabled || !departmentId}
      clearable={clearable}
      selectedLabel={selectedLabel}
      ariaLabel="Course select"
    />
  );
}
