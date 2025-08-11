import { Module, Global } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Global() //Make available everywhere
@Module({
    providers: [{
        provide: 'FIREBASE_ADMIN',
        useFactory: () => {
            const base64ServiceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
            let serviceAccount;
            if (base64ServiceAccountKey) {
                serviceAccount = JSON.parse(Buffer.from(base64ServiceAccountKey, 'base64').toString('utf8'));
            } else if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
                serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
            } else {
                throw new Error('No firebase credentials provided');
            }
            return admin.initializeApp({
                credential: admin.credential.cert(serviceAccount as admin.ServiceAccount), //Firebase Admin method to create authentication credentials from a service account certificate
            })
        }
    },
    ],
    exports: ['FIREBASE_ADMIN'],
})

export class FirebaseModule {}