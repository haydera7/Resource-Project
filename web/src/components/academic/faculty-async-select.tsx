'use client';

import { useState } from 'react';
import {
  AsyncSearchSelect,
  AsyncSelectOption,
} from '@/components/common/async-search-select';
import { useFacultiesQuery } from '@/hooks/use-academic';

export interface FacultyAsyncSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  selectedLabel?: string;
}

export function FacultyAsyncSelect({
  value,
  onChange,
  placeholder = 'Select a faculty...',
  disabled = false,
  clearable = true,
  selectedLabel,
}: FacultyAsyncSelectProps) {
  const [search, setSearch] = useState('');
  const facultiesQuery = useFacultiesQuery({
    page: 1,
    limit: 50,
    search: search || undefined,
  });

  const options: AsyncSelectOption[] = (facultiesQuery.data?.data ?? []).map(
    (f) => ({
      value: f.id,
      label: f.name,
    }),
  );

  return (
    <AsyncSearchSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={facultiesQuery.isLoading}
      isError={facultiesQuery.isError}
      onRetry={() => void facultiesQuery.refetch()}
      onSearchChange={setSearch}
      placeholder={placeholder}
      emptyMessage="No faculties found"
      disabled={disabled}
      clearable={clearable}
      selectedLabel={selectedLabel}
      ariaLabel="Faculty select"
    />
  );
}
