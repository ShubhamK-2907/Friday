// A gatekeeper to read the Authorization: Bearer <idToken> header and verifies it via admin SDK
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { Request } from 'express';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
    //Inject the provider with token FIREBASE_ADMIN
    constructor(@Inject('FIREBASE_ADMIN') private readonly firebaseApp: admin.app.App) {}

    /*
        canActivate: main guard method to determine if a request should be allowed through
        ExecutionContext: NestJS context containing request/response info
        (req as any).user = decoded; Attach user info to request
    */
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const req = context.switchToHttp().getRequest<Request>();
        const auth = req.headers.authorization;
        if (!auth || !auth.startsWith('Bearer ')) throw new UnauthorizedException('No Auth token');

        const token = auth.split(' ')[1];

        try {
            const decoded = await this.firebaseApp.auth().verifyIdToken(token);
            (req as any).user = decoded;
            return true;
        } catch (err) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}