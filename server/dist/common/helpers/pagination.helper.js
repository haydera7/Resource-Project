"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPaginatedResponse = createPaginatedResponse;
function createPaginatedResponse(data, totalItems, query) {
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / query.limit);
    return {
        data,
        meta: {
            page: query.page,
            limit: query.limit,
            totalItems,
            totalPages,
            hasNextPage: query.page < totalPages,
            hasPreviousPage: query.page > 1 && totalPages > 0,
        },
    };
}
//# sourceMappingURL=pagination.helper.js.map