"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const event_emitter_1 = require("@nestjs/event-emitter");
const schedule_1 = require("@nestjs/schedule");
const throttler_1 = require("@nestjs/throttler");
const typeorm_1 = require("@nestjs/typeorm");
const roles_guard_1 = require("./common/guards/roles.guard");
const config_2 = require("./config");
const health_module_1 = require("./health/health.module");
const academic_module_1 = require("./modules/academic/academic.module");
const auth_module_1 = require("./modules/auth/auth.module");
const jwt_auth_guard_1 = require("./modules/auth/guards/jwt-auth.guard");
const bank_accounts_module_1 = require("./modules/bank-accounts/bank-accounts.module");
const examinations_module_1 = require("./modules/examinations/examinations.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const payments_module_1 = require("./modules/payments/payments.module");
const plans_module_1 = require("./modules/plans/plans.module");
const reports_module_1 = require("./modules/reports/reports.module");
const resources_module_1 = require("./modules/resources/resources.module");
const storage_module_1 = require("./modules/storage/storage.module");
const subscriptions_module_1 = require("./modules/subscriptions/subscriptions.module");
const users_module_1 = require("./modules/users/users.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [
                    config_2.appConfig,
                    config_2.databaseConfig,
                    config_2.jwtConfig,
                    config_2.mailConfig,
                    config_2.paymentsConfig,
                    config_2.reportsConfig,
                    config_2.resourcesConfig,
                    config_2.storageConfig,
                    config_2.fcmConfig,
                ],
                validate: config_2.validateEnv,
            }),
            event_emitter_1.EventEmitterModule.forRoot(),
            schedule_1.ScheduleModule.forRoot(),
            typeorm_1.TypeOrmModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    type: 'postgres',
                    host: config.getOrThrow('database.host'),
                    port: config.getOrThrow('database.port'),
                    username: config.getOrThrow('database.username'),
                    password: config.getOrThrow('database.password'),
                    database: config.getOrThrow('database.name'),
                    ssl: config.get('database.ssl')
                        ? { rejectUnauthorized: false }
                        : false,
                    autoLoadEntities: true,
                    synchronize: false,
                    logging: config.get('app.nodeEnv') === 'development',
                }),
            }),
            throttler_1.ThrottlerModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => [
                    {
                        ttl: config.getOrThrow('app.throttleTtlMs'),
                        limit: config.getOrThrow('app.throttleLimit'),
                    },
                ],
            }),
            health_module_1.HealthModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            academic_module_1.AcademicModule,
            resources_module_1.ResourcesModule,
            examinations_module_1.ExaminationsModule,
            plans_module_1.PlansModule,
            subscriptions_module_1.SubscriptionsModule,
            bank_accounts_module_1.BankAccountsModule,
            payments_module_1.PaymentsModule,
            reports_module_1.ReportsModule,
            notifications_module_1.NotificationsModule,
            storage_module_1.StorageModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: roles_guard_1.RolesGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map