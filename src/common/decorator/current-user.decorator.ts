import {
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

/**
 * Retrieves the authenticated user from the request.
 *
 * Example:
 * @CurrentUser() user
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();

    return request.user;
  },
);