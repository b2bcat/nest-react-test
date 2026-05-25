import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { AppModule } from './app.module';

function loadOpenApiDocument(): OpenAPIObject {
  const specPath = join(
    process.cwd(),
    '..',
    'specs/001-work-journal/contracts/openapi.yaml',
  );
  return yaml.load(readFileSync(specPath, 'utf8')) as OpenAPIObject;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  });

  const openApiDoc = loadOpenApiDocument();
  SwaggerModule.setup('docs', app, openApiDoc, {
    jsonDocumentUrl: 'docs-json',
    swaggerOptions: { persistAuthorization: true },
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}

bootstrap();
