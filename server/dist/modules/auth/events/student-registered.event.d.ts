export declare const STUDENT_REGISTERED_EVENT = "student.registered";
export declare class StudentRegisteredEvent {
    readonly studentId: string;
    readonly facultyId: string;
    readonly departmentId: string;
    constructor(studentId: string, facultyId: string, departmentId: string);
}
