import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Role } from '../constants/roles.enum';
import { FACULTY_SCOPE_KEY } from '../decorators/faculty-scope.decorator';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

export function assertFacultyScope(
  user: AuthenticatedUser,
  targetFacultyId: string,
): void {
  if (user.role === Role.SUPER_ADMIN) {
    return;
  }

  if (user.role === Role.ADMIN) {
    if (!user.facultyId || user.facultyId !== targetFacultyId) {
      throw new ForbiddenException(
        'Admins may only access resources within their assigned faculty',
      );
    }
    return;
  }

  throw new ForbiddenException('Insufficient permissions');
}

@Injectable()
export class FacultyScopeGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (user.role === Role.SUPER_ADMIN) {
      return true;
    }

    if (user.role !== Role.ADMIN) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const paramName =
      this.reflector.getAllAndOverride<string>(FACULTY_SCOPE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'facultyId';

    const body = request.body as Record<string, unknown> | undefined;
    const query = request.query as Record<string, unknown> | undefined;
    const targetFacultyId =
      request.params?.[paramName] ?? body?.[paramName] ?? query?.[paramName];

    if (typeof targetFacultyId === 'string' && targetFacultyId.length > 0) {
      assertFacultyScope(user, targetFacultyId);
    }

    return true;
  }
}
