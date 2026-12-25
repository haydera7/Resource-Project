import { BaseEntity } from '../../../common/entities/base.entity';
import { Course } from './course.entity';
import { Faculty } from './faculty.entity';
export declare class Department extends BaseEntity {
    name: string;
    code: string | null;
    facultyId: string;
    faculty: Faculty;
    courses: Course[];
}
