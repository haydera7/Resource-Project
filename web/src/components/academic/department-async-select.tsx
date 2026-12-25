'use client';

import { useState } from 'react';
import {
  AsyncSearchSelect,
  AsyncSelectOption,
} from '@/components/common/async-search-select';
import { useDepartmentsQuery } from '@/hooks/use-academic';

export interface DepartmentAsyncSelectProps {
  value: string;
  onChange: (value: string) => void;
  facultyId?: string;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  selectedLabel?: string;
}

export function DepartmentAsyncSelect({
  value,
  onChange,
  facultyId,
  placeholder = 'Select a department...',
  disabled = false,
  clearable = true,
  selectedLabel,
}: DepartmentAsyncSelectProps) {
  const [search, setSearch] = useState('');
  const departmentsQuery = useDepartmentsQuery(
    {
      page: 1,
      limit: 50,
      facultyId: facultyId || undefined,
      search: search || undefined,
    },
    !disabled,
  );

  const options: AsyncSelectOption[] = (departmentsQuery.data?.data ?? []).map(
    (d) => ({
      value: d.id,
      label: d.code ? `${d.name} (${d.code})` : d.name,
    }),
  );

  return (
    <AsyncSearchSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={departmentsQuery.isLoading}
      isError={departmentsQuery.isError}
      onRetry={() => void departmentsQuery.refetch()}
      onSearchChange={setSearch}
      placeholder={placeholder}
      emptyMessage="No departments found"
      disabled={disabled}
      clearable={clearable}
      selectedLabel={selectedLabel}
      ariaLabel="Department select"
    />
  );
}
