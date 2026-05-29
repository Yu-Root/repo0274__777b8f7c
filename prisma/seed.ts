import { PrismaClient, UserRole, TaskStatus, InspectionType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化 Seed 数据...');

  const saltRounds = 10;
  const defaultPassword = await bcrypt.hash('123456', saltRounds);

  const [inspector, qualityManager, admin] = await prisma.$transaction(
    async (tx) => {
      await tx.user.deleteMany({});

      const inspector = await tx.user.create({
        data: {
          username: 'inspector',
          password: defaultPassword,
          name: '张检验员',
          role: UserRole.INSPECTOR,
        },
      });

      const qualityManager = await tx.user.create({
        data: {
          username: 'qm',
          password: defaultPassword,
          name: '李经理',
          role: UserRole.QUALITY_MANAGER,
        },
      });

      const admin = await tx.user.create({
        data: {
          username: 'admin',
          password: defaultPassword,
          name: '管理员',
          role: UserRole.ADMIN,
        },
      });

      return [inspector, qualityManager, admin];
    },
  );

  console.log('用户账号创建完成:');
  console.log(`  - 检验员: inspector / 123456`);
  console.log(`  - 质量经理: qm / 123456`);
  console.log(`  - 管理员: admin / 123456`);

  const [catheterPlan, valvePlan] = await prisma.$transaction(
    async (tx) => {
      await tx.inspectionPlan.deleteMany({});

      const catheterPlan = await tx.inspectionPlan.create({
        data: {
          name: '医用导管检验计划',
          code: 'IP-CATH-001',
          description: '用于医疗器械配件医用导管的来料检验',
          items: [
            {
              name: '外观检查',
              type: InspectionType.TEXT,
              specification: '无明显划痕、变形、裂纹，表面光滑',
              unit: null,
            },
            {
              name: '直径测量',
              type: InspectionType.NUMERIC,
              specification: null,
              lowerLimit: 9.5,
              upperLimit: 10.5,
              unit: 'mm',
            },
            {
              name: '长度测量',
              type: InspectionType.NUMERIC,
              specification: null,
              lowerLimit: 95,
              upperLimit: 105,
              unit: 'mm',
            },
            {
              name: '包装完整性',
              type: InspectionType.TEXT,
              specification: '包装完好，无破损，密封完整',
              unit: null,
            },
          ] as any,
        },
      });

      const valvePlan = await tx.inspectionPlan.create({
        data: {
          name: '医用阀门检验计划',
          code: 'IP-VALVE-001',
          description: '用于医疗器械配件医用阀门的来料检验',
          items: [
            {
              name: '外观检查',
              type: InspectionType.TEXT,
              specification: '无锈蚀、无毛刺、表面光洁',
              unit: null,
            },
            {
              name: '内径测量',
              type: InspectionType.NUMERIC,
              specification: null,
              lowerLimit: 4.8,
              upperLimit: 5.2,
              unit: 'mm',
            },
            {
              name: '密封性能',
              type: InspectionType.TEXT,
              specification: '无泄漏现象',
              unit: null,
            },
          ] as any,
        },
      });

      return [catheterPlan, valvePlan];
    },
  );

  console.log('检验计划创建完成:');
  console.log(`  - ${catheterPlan.name} (${catheterPlan.code})`);
  console.log(`  - ${valvePlan.name} (${valvePlan.code})`);

  await prisma.$transaction(async (tx) => {
    await tx.inspectionTask.deleteMany({});

    const today = new Date();
    const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;

    await tx.inspectionTask.create({
      data: {
        taskNo: `IT-${dateStr}-0001`,
        planId: catheterPlan.id,
        batchNo: 'BATCH-CATH-2024-001',
        supplierName: '北京医疗器械供应商A',
        materialName: '医用导管（PVC）',
        quantity: 500,
        unit: '根',
        status: TaskStatus.pending,
        assigneeId: inspector.id,
      },
    });

    await tx.inspectionTask.create({
      data: {
        taskNo: `IT-${dateStr}-0002`,
        planId: catheterPlan.id,
        batchNo: 'BATCH-CATH-2024-002',
        supplierName: '上海医疗器械供应商B',
        materialName: '医用导管（硅胶）',
        quantity: 300,
        unit: '根',
        status: TaskStatus.pending,
        assigneeId: inspector.id,
      },
    });

    await tx.inspectionTask.create({
      data: {
        taskNo: `IT-${dateStr}-0003`,
        planId: valvePlan.id,
        batchNo: 'BATCH-VALVE-2024-001',
        supplierName: '深圳精密配件有限公司',
        materialName: '医用不锈钢阀门',
        quantity: 1000,
        unit: '个',
        status: TaskStatus.pending,
        assigneeId: inspector.id,
      },
    });
  });

  console.log('检验任务创建完成:');
  console.log(`  - 创建了 3 个待检任务，已分配给检验员`);

  console.log('');
  console.log('========================================');
  console.log('Seed 数据初始化完成！');
  console.log('========================================');
  console.log('');
  console.log('测试账号:');
  console.log('  检验员:   username: inspector, password: 123456');
  console.log('  质量经理: username: qm,        password: 123456');
  console.log('  管理员:   username: admin,     password: 123456');
  console.log('');
  console.log('API 文档: http://localhost:3001/api/docs');
  console.log('前端地址: http://localhost:3000');
  console.log('');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
