import request from 'supertest';
import { INestApplication } from '@nestjs/common';

export async function loginAs(
  app: INestApplication,
  username: string,
  password: string,
): Promise<string> {
  const res = await request(app.getHttpServer())
    .post('/api/auth/login')
    .send({ username, password })
    .expect(200);
  return res.body.accessToken as string;
}
