import { ConfigService } from '@nestjs/config';
import { Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { User } from '../../users/entities/user.entity';
export interface AccessTokenPayload {
    sub: string;
    role: Role;
    type: 'access';
}
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly usersRepository;
    constructor(configService: ConfigService, usersRepository: Repository<User>);
    validate(payload: AccessTokenPayload): Promise<AuthenticatedUser>;
}
export {};
