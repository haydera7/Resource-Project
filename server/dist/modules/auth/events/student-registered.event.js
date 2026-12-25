"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentRegisteredEvent = exports.STUDENT_REGISTERED_EVENT = void 0;
exports.STUDENT_REGISTERED_EVENT = 'student.registered';
class StudentRegisteredEvent {
    studentId;
    facultyId;
    departmentId;
    constructor(studentId, facultyId, departmentId) {
        this.studentId = studentId;
        this.facultyId = facultyId;
        this.departmentId = departmentId;
    }
}
exports.StudentRegisteredEvent = StudentRegisteredEvent;
//# sourceMappingURL=student-registered.event.js.map