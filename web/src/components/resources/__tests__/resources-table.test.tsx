import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ResourcesTable } from '@/components/resources/resources-table';
import { ResourceItem } from '@/types/resources';

describe('ResourcesTable conversion gating', () => {
  const baseResource: ResourceItem = {
    id: 'res-1',
    title: 'Week 1 Lecture',
    description: null,
    facultyId: 'fac-1',
    departmentId: 'dept-1',
    categoryId: 'cat-1',
    semester: 1,
    fileKind: 'DOCUMENT',
    originalName: 'week1.docx',
    originalMimeType:
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    originalSizeBytes: 2048,
    viewMimeType: null,
    viewSizeBytes: null,
    conversionStatus: 'PENDING',
    conversionError: null,
    uploaderId: 'adm-1',
    status: 'DRAFT',
    publishedAt: null,
    createdAt: '2026-12-25T00:00:00.000Z',
    updatedAt: '2026-12-25T00:00:00.000Z',
  };

  it('disables Publish button while conversionStatus is PENDING', () => {
    render(
      <ResourcesTable
        data={[baseResource]}
        isLoading={false}
        onRetryQuery={vi.fn()}
        onPageChange={vi.fn()}
        categoryMap={new Map([['cat-1', 'Lecture Notes']])}
        departmentMap={new Map([['dept-1', 'Software Engineering']])}
        onPreview={vi.fn()}
        onEdit={vi.fn()}
        onReplaceFile={vi.fn()}
        onTogglePublish={vi.fn()}
        onRetryConversion={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const publishBtn = screen.getByRole('button', { name: /publish resource/i });
    expect(publishBtn).toBeDisabled();
  });

  it('enables Publish button once conversionStatus is READY', () => {
    render(
      <ResourcesTable
        data={[{ ...baseResource, conversionStatus: 'READY' }]}
        isLoading={false}
        onRetryQuery={vi.fn()}
        onPageChange={vi.fn()}
        categoryMap={new Map([['cat-1', 'Lecture Notes']])}
        departmentMap={new Map([['dept-1', 'Software Engineering']])}
        onPreview={vi.fn()}
        onEdit={vi.fn()}
        onReplaceFile={vi.fn()}
        onTogglePublish={vi.fn()}
        onRetryConversion={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const publishBtn = screen.getByRole('button', { name: /publish resource/i });
    expect(publishBtn).toBeEnabled();
  });
});
