"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FacultyScopeParam = exports.FACULTY_SCOPE_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.FACULTY_SCOPE_KEY = 'facultyScopeParam';
const FacultyScopeParam = (paramName = 'facultyId') => (0, common_1.SetMetadata)(exports.FACULTY_SCOPE_KEY, paramName);
exports.FacultyScopeParam = FacultyScopeParam;
//# sourceMappingURL=faculty-scope.decorator.js.map