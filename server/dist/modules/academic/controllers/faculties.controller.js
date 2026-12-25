"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacultiesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const faculties_dto_1 = require("../dto/faculties.dto");
const faculties_service_1 = require("../services/faculties.service");
let FacultiesController = class FacultiesController {
    facultiesService;
    constructor(facultiesService) {
        this.facultiesService = facultiesService;
    }
    findAll(query) {
        return this.facultiesService.findAll(query);
    }
    findOne(id) {
        return this.facultiesService.findOne(id);
    }
    create(dto) {
        return this.facultiesService.create(dto);
    }
    update(id, dto) {
        return this.facultiesService.update(id, dto);
    }
    remove(id) {
        return this.facultiesService.remove(id);
    }
};
exports.FacultiesController = FacultiesController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN, roles_enum_1.Role.ADMIN, roles_enum_1.Role.STUDENT),
    (0, swagger_1.ApiOperation)({
        summary: 'List faculties (paginated & searchable). Accessible to any authenticated user.',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [faculties_dto_1.ListFacultiesQueryDto]),
    __metadata("design:returntype", void 0)
], FacultiesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN, roles_enum_1.Role.ADMIN, roles_enum_1.Role.STUDENT),
    (0, swagger_1.ApiOperation)({
        summary: 'Get faculty details with department count (authenticated).',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FacultiesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Create a faculty (SUPER_ADMIN only).' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [faculties_dto_1.CreateFacultyDto]),
    __metadata("design:returntype", void 0)
], FacultiesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Update a faculty (SUPER_ADMIN only).' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, faculties_dto_1.UpdateFacultyDto]),
    __metadata("design:returntype", void 0)
], FacultiesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({
        summary: 'Delete a faculty (SUPER_ADMIN only; blocked with 409 if dependents exist).',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FacultiesController.prototype, "remove", null);
exports.FacultiesController = FacultiesController = __decorate([
    (0, swagger_1.ApiTags)('Faculties'),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, common_1.Controller)('faculties'),
    __metadata("design:paramtypes", [faculties_service_1.FacultiesService])
], FacultiesController);
//# sourceMappingURL=faculties.controller.js.map