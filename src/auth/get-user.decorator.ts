// Custom parameter decorator that makes it super easy to get the Firebase user information in our controllers
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetFirebaseUser = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req.user; // decoded token from guard
});
