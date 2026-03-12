import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Habilita CORS para que el frontend pueda acceder
  app.enableCors();
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,      
    forbidNonWhitelisted: true, 
    transform: true,
  }));

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') ?? 3000;
  
  // Escucha en todas las interfaces (0.0.0.0) para que sea accesible desde Docker
  await app.listen(port, '0.0.0.0');
  
  console.log(`Server running on http://localhost:${port} and http://0.0.0.0:${port}`);
}
bootstrap()
