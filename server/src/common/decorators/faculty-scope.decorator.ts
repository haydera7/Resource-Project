import { SetMetadata } from '@nestjs/common';

export const FACULTY_SCOPE_KEY = 'facultyScopeParam';
export const FacultyScopeParam = (paramName = 'facultyId') =>
  SetMetadata(FACULTY_SCOPE_KEY, paramName);
