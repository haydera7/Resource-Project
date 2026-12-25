import { PaginationQueryDto } from '../dto/pagination-query.dto';
import { PaginatedResponse } from '../interfaces/paginated-response.interface';
export declare function createPaginatedResponse<T>(data: T[], totalItems: number, query: Pick<PaginationQueryDto, 'page' | 'limit'>): PaginatedResponse<T>;
