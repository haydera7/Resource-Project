import { BaseEntity } from '../../../common/entities/base.entity';
import { Department } from './department.entity';
export declare class Faculty extends BaseEntity {
    name: string;
    description: string | null;
    departments: Department[];
}
