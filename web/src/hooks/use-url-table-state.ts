'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export function useUrlTableState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageParam = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const search = searchParams.get('search') ?? '';

  const getParam = useCallback(
    (key: string) => searchParams.get(key) ?? '',
    [searchParams],
  );

  const setParams = useCallback(
    (updates: Record<string, string | number | null | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, val] of Object.entries(updates)) {
        if (val === undefined || val === null || val === '') {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const setPage = useCallback(
    (nextPage: number) => setParams({ page: nextPage > 1 ? nextPage : null }),
    [setParams],
  );

  return {
    page,
    search,
    getParam,
    setParam: (key: string, value: string | null) =>
      setParams({ [key]: value, page: null }),
    setPage,
    setSearch: (nextSearch: string) =>
      setParams({ search: nextSearch || null, page: null }),
  };
}
