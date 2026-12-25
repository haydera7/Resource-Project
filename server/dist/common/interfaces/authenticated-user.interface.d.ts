import { Role } from '../constants/roles.enum';
import { UserStatus } from '../constants/user-status.enum';
export interface AuthenticatedUser {
    id: string;
    email: string;
    fullName: string;
    role: Role;
    status: UserStatus;
    facultyId: string | null;
    departmentId: string | null;
}
