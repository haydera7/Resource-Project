import { DataSource, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { Examination } from '../../examinations/entities/examination.entity';
import { PlanLimitType } from '../../plans/enums/plan-limit-type.enum';
import { Category } from '../../resources/entities/category.entity';
import { Resource } from '../../resources/entities/resource.entity';
import { SubscriptionsService } from './subscriptions.service';
export declare class PlanAccessService {
    private readonly dataSource;
    private readonly subscriptionsService;
    private readonly categoriesRepository;
    constructor(dataSource: DataSource, subscriptionsService: SubscriptionsService, categoriesRepository: Repository<Category>);
    resolveResourceLimitType(resource: Pick<Resource, 'fileKind' | 'categoryId'>, category?: Pick<Category, 'planLimitType'> | null): PlanLimitType;
    resolveExaminationLimitType(): PlanLimitType;
    assertAndRecordResourceAccess(student: AuthenticatedUser, resource: Resource): Promise<void>;
    assertAndRecordExaminationAccess(student: AuthenticatedUser, exam: Examination): Promise<void>;
    private lockActiveSubscription;
    private countUsageForLimitType;
    private formatLimitLabel;
}
