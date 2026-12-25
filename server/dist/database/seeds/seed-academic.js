"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const department_entity_1 = require("../../modules/academic/entities/department.entity");
const faculty_entity_1 = require("../../modules/academic/entities/faculty.entity");
const data_source_1 = __importDefault(require("../data-source"));
const SAMPLE_FACULTIES = [
    {
        name: 'Engineering',
        description: 'Jimma Institute of Technology',
        departments: [
            { name: 'Software Engineering', code: 'SWE' },
            { name: 'Electrical Engineering', code: 'ECE' },
        ],
    },
    {
        name: 'Natural Sciences',
        description: 'College of Natural Sciences',
        departments: [
            { name: 'Computer Science', code: 'CS' },
            { name: 'Mathematics', code: 'MATH' },
        ],
    },
];
async function upsertFaculty(name, description) {
    const repo = data_source_1.default.getRepository(faculty_entity_1.Faculty);
    const existing = await repo
        .createQueryBuilder('faculty')
        .where('LOWER(faculty.name) = LOWER(:name)', { name })
        .getOne();
    if (existing) {
        return existing;
    }
    return repo.save(repo.create({ name, description }));
}
async function upsertDepartment(facultyId, name, code) {
    const repo = data_source_1.default.getRepository(department_entity_1.Department);
    const existing = await repo
        .createQueryBuilder('dept')
        .where('dept.facultyId = :facultyId', { facultyId })
        .andWhere('LOWER(dept.name) = LOWER(:name)', { name })
        .getOne();
    if (existing) {
        return existing;
    }
    return repo.save(repo.create({
        facultyId,
        name,
        code: code ?? null,
    }));
}
async function seedAcademic() {
    const logger = new common_1.Logger('SeedAcademic');
    const withSamples = process.argv.includes('--with-samples') ||
        process.env.SEED_SAMPLE_ACADEMIC === 'true';
    await data_source_1.default.initialize();
    try {
        await upsertFaculty('Freshman', 'Freshman Program (common first-year courses)');
        logger.log('Ensured "Freshman" faculty exists.');
        if (withSamples) {
            for (const sample of SAMPLE_FACULTIES) {
                const faculty = await upsertFaculty(sample.name, sample.description);
                for (const dept of sample.departments) {
                    await upsertDepartment(faculty.id, dept.name, dept.code);
                }
            }
            logger.log('Seeded sample development faculties and departments.');
        }
    }
    finally {
        await data_source_1.default.destroy();
    }
}
void seedAcademic();
//# sourceMappingURL=seed-academic.js.map