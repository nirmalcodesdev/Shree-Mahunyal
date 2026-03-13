import { PaginationQuery } from '../types';
import config from '../config';

export const getPaginationParams = (query: any): Required<PaginationQuery> => {
  const page = Math.max(1, parseInt(query.page as string, 10) || 1);
  const limit = Math.min(
    config.pagination.maxPageSize,
    Math.max(1, parseInt(query.limit as string, 10) || config.pagination.defaultPageSize)
  );
  const sortBy = (query.sortBy as string) || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  return { page, limit, sortBy, sortOrder };
};

export const getSkipValue = (page: number, limit: number): number => {
  return (page - 1) * limit;
};
