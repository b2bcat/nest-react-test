import * as bcrypt from 'bcrypt';
import dataSource from '../data-source';
import { User, UserRole } from '../../users/entities/user.entity';
import { WorkType } from '../../work-types/entities/work-type.entity';
import { MeasurementUnit } from '../../measurement-units/entities/measurement-unit.entity';
import { Executor } from '../../executors/entities/executor.entity';

async function seed() {
  await dataSource.initialize();
  const userRepo = dataSource.getRepository(User);
  const workTypeRepo = dataSource.getRepository(WorkType);
  const unitRepo = dataSource.getRepository(MeasurementUnit);
  const executorRepo = dataSource.getRepository(Executor);

  const foremanPass = process.env.SEED_FOREMAN_PASSWORD ?? 'foreman123';
  const adminPass = process.env.SEED_ADMIN_PASSWORD ?? 'admin123';

  for (const [username, password, role, displayName] of [
    ['foreman', foremanPass, UserRole.FOREMAN, 'Прораб Иванов'],
    ['admin', adminPass, UserRole.ADMIN, 'Администратор'],
  ] as const) {
    const existing = await userRepo.findOne({ where: { username } });
    if (!existing) {
      await userRepo.save(
        userRepo.create({
          username,
          passwordHash: await bcrypt.hash(password, 10),
          role,
          displayName,
        }),
      );
    }
  }

  const workTypes = [
    'Кладка перегородок',
    'Монтаж опалубки',
    'Армирование',
    'Штукатурные работы',
    'Земляные работы',
  ];
  for (const name of workTypes) {
    if (!(await workTypeRepo.findOne({ where: { name } }))) {
      await workTypeRepo.save(workTypeRepo.create({ name }));
    }
  }

  const units = ['м³', 'м²', 'п.м.', 'шт.', 'т'];
  for (let i = 0; i < units.length; i++) {
    const name = units[i];
    if (!(await unitRepo.findOne({ where: { name } }))) {
      await unitRepo.save(unitRepo.create({ name, sortOrder: i }));
    }
  }

  const executors = [
    'Петров Пётр Петрович',
    'Сидоров Сидор Сидорович',
    'Козлов Козёл Козлович',
  ];
  for (let i = 0; i < executors.length; i++) {
    const fullName = executors[i];
    if (!(await executorRepo.findOne({ where: { fullName } }))) {
      await executorRepo.save(executorRepo.create({ fullName, sortOrder: i }));
    }
  }

  await dataSource.destroy();
  console.log('Seed completed');
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
