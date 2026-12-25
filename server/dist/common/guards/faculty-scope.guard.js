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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacultyScopeGuard = void 0;
exports.assertFacultyScope = assertFacultyScope;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const roles_enum_1 = require("../constants/roles.enum");
const faculty_scope_decorator_1 = require("../decorators/faculty-scope.decorator");
function assertFacultyScope(user, targetFacultyId) {
    if (user.role === roles_enum_1.Role.SUPER_ADMIN) {
        return;
    }
    if (user.role === roles_enum_1.Role.ADMIN) {
        if (!user.facultyId || user.facultyId !== targetFacultyId) {
            throw new common_1.ForbiddenException('Admins may only access resources within their assigned faculty');
        }
        return;
    }
    throw new common_1.ForbiddenException('Insufficient permissions');
}
let FacultyScopeGuard = class FacultyScopeGuard {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const request = context
            .switchToHttp()
            .getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('Authentication required');
        }
        if (user.role === roles_enum_1.Role.SUPER_ADMIN) {
            return true;
        }
        if (user.role !== roles_enum_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Insufficient permissions');
        }
        const paramName = this.reflector.getAllAndOverride(faculty_scope_decorator_1.FACULTY_SCOPE_KEY, [
            context.getHandler(),
            context.getClass(),
        ]) ?? 'facultyId';
        const body = request.body;
        const query = request.query;
        const targetFacultyId = request.params?.[paramName] ?? body?.[paramName] ?? query?.[paramName];
        if (typeof targetFacultyId === 'string' && targetFacultyId.length > 0) {
            assertFacultyScope(user, targetFacultyId);
        }
        return true;
    }
};
exports.FacultyScopeGuard = FacultyScopeGuard;
exports.FacultyScopeGuard = FacultyScopeGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], FacultyScopeGuard);
//# sourceMappingURL=faculty-scope.guard.js.map