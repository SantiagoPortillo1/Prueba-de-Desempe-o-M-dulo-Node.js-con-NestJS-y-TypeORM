import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'; 

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configuración Global de Pipes y Filtros
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  // config de swagger 
  const config = new DocumentBuilder()
    .setTitle('TechHelpDesk API')
    .setDescription('Sistema de gestión de tickets de soporte técnico')
    .setVersion('1.0')
    .addBearerAuth() // Habilita el botón de candado para JWT
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document); // Ruta actualizada sin /api

  await app.listen(3000); 
  console.log(`Application is running on: ${await app.getUrl()}/docs`);
}
bootstrap();