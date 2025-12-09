import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let message = exception.message;

    // Lógica para extraer el mensaje de error cuando viene de class-validator o es un objeto
    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
    ) {
      // Forzamos el tipo 'any' para evitar el error de TypeScript "unknown is not string"
      const msg = (exceptionResponse as any).message;
      // Si es un array (errores de validación múltiples), lo unimos o lo dejamos así
      message = Array.isArray(msg) ? msg.join(', ') : msg;
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message: message,
      timestamp: new Date().toISOString(),
    });
  }
}