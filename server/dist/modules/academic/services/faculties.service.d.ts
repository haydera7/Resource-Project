import { Repository } from 'typeorm';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../deletion/deletion-guard.service';
import { CreateFacultyDto, FacultyResponse, ListFacultiesQueryDto, UpdateFacultyDto } from '../dto/faculties.dto';
import { Faculty } from '../entities/faculty.entity';
export declare class FacultiesService {
    private readonly facultiesRepository;
    private readonly deletionGuard;
    constructor(facultiesRepository: Repository<Faculty>, deletionGuard: DeletionGuardService);
    private toResponse;
    findAll(query: ListFacultiesQueryDto): Promise<PaginatedResponse<FacultyResponse>>;
    findOne(id: string): Promise<FacultyResponse>;
    create(dto: CreateFacultyDto): Promise<FacultyResponse>;
    update(id: string, dto: UpdateFacultyDto): Promise<FacultyResponse>;
    remove(id: string): Promise<{
        message: string;
    }>;
    private assertNameUnique;
}
