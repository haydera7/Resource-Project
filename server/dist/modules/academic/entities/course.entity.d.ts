import { BaseEntity } from '../../../common/entities/base.entity';
import { Department } from './department.entity';
export declare class Course extends BaseEntity {
    name: string;
    code: string;
    description: string | null;
    departmentId: string;
    department: Department;
}
