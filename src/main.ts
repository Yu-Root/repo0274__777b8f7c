import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('质量检验与不合格品处理系统 API')
    .setDescription('医疗器械配件工厂来料检验系统的 RESTful API 文档')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('认证', '用户登录和认证相关接口')
    .addTag('检验计划', '检验计划管理接口')
    .addTag('检验任务', '检验任务管理接口')
    .addTag('检验结果', '检验结果提交和查询接口')
    .addTag('缺陷记录', '缺陷记录查询接口')
    .addTag('处置单', '不合格品处置单管理接口')
    .addTag('审计日志', '系统操作审计日志')
    .addTag('质量统计', '质量数据统计分析')
    .addTag('健康检查', '系统健康状态检查')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 应用已启动，端口: ${port}`);
  console.log(`📄 API 文档: http://localhost:${port}/api/docs`);
}

bootstrap();
