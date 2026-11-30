import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { AuthenticatedUser } from '../../common/interfaces/user.interface';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = AuthenticatedUser>(
    err: unknown,
    user: TUser | null | undefined,
    info: unknown,
    context: ExecutionContext,
    status?: number,
  ): TUser {
    if (err) {
      throw err;
    }

    if (!user) {
      const message =
        typeof info === 'object' &&
        info !== null &&
        'message' in info &&
        typeof info.message === 'string'
          ? info.message
          : 'Authentication required';

      throw new UnauthorizedException(message);
    }

    return user;
  }
}