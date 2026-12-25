"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const category_entity_1 = require("../../modules/resources/entities/category.entity");
const data_source_1 = __importDefault(require("../data-source"));
const INITIAL_CATEGORIES = [
    { name: 'Lecture Notes', isSystem: false },
    { name: 'Assignments', isSystem: false },
    { name: 'Projects', isSystem: false },
    { name: 'Presentations', isSystem: false },
    { name: 'Tutorials', isSystem: false },
    { name: 'Reference Materials', isSystem: false },
    { name: 'Previous Examinations', isSystem: true },
    { name: 'Other', isSystem: false },
];
async function seedCategories() {
    const logger = new common_1.Logger('SeedCategories');
    await data_source_1.default.initialize();
    try {
        const repo = data_source_1.default.getRepository(category_entity_1.Category);
        for (const item of INITIAL_CATEGORIES) {
            const existing = await repo
                .createQueryBuilder('cat')
                .where('LOWER(cat.name) = LOWER(:name)', { name: item.name })
                .getOne();
            if (existing) {
                if (item.isSystem && !existing.isSystem) {
                    existing.isSystem = true;
                    await repo.save(existing);
                }
                continue;
            }
            await repo.save(repo.create({
                name: item.name,
                isActive: true,
                isSystem: item.isSystem,
            }));
        }
        logger.log('Ensured all 8 initial resource categories exist.');
    }
    finally {
        await data_source_1.default.destroy();
    }
}
void seedCategories();
//# sourceMappingURL=seed-categories.js.map