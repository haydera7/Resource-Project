import { CreateFacultyDto, ListFacultiesQueryDto, UpdateFacultyDto } from '../dto/faculties.dto';
import { FacultiesService } from '../services/faculties.service';
export declare class FacultiesController {
    private readonly facultiesService;
    constructor(facultiesService: FacultiesService);
    findAll(query: ListFacultiesQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/faculties.dto").FacultyResponse>>;
    findOne(id: string): Promise<import("../dto/faculties.dto").FacultyResponse>;
    create(dto: CreateFacultyDto): Promise<import("../dto/faculties.dto").FacultyResponse>;
    update(id: string, dto: UpdateFacultyDto): Promise<import("../dto/faculties.dto").FacultyResponse>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
