import { Role } from '../../../common/constants/roles.enum';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Department } from '../../academic/entities/department.entity';
import { Faculty } from '../../academic/entities/faculty.entity';
export declare class User extends BaseEntity {
    fullName: string;
    email: string;
    phone: string | null;
    passwordHash: string;
    role: Role;
    status: UserStatus;
    facultyId: string | null;
    faculty: Faculty | null;
    departmentId: string | null;
    department: Department | null;
    deletedAt: Date | null;
}
