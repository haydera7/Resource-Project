export const STUDENT_REGISTERED_EVENT = 'student.registered';

export class StudentRegisteredEvent {
  constructor(
    public readonly studentId: string,
    public readonly facultyId: string,
    public readonly departmentId: string,
  ) {}
}
