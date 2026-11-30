import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { Organisation } from '../../organisation/entities/organisation.entity';
import { User, UserRole } from '../../users/entities/users.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  schema: 'public',

  entities: [User, Organisation],

  synchronize: false,
});

function validateDatabaseConfiguration() {
  const requiredVariables = [
    'DB_HOST',
    'DB_USERNAME',
    'DB_PASSWORD',
    'DB_DATABASE',
  ];
  const missingVariables = requiredVariables.filter(
    (name) => !process.env[name],
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required database environment variables: ${missingVariables.join(', ')}`,
    );
  }
}

async function seedSuperAdmin() {
  try {
    validateDatabaseConfiguration();
    await AppDataSource.initialize();

    const userRepository = AppDataSource.getRepository(User);

    const email = process.env.SUPERADMIN_EMAIL;
    const password = process.env.SUPERADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        'SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD must be configured.',
      );
    }

    const existingUser = await userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      console.log('SuperAdmin already exists. No changes made.');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const superAdmin = userRepository.create({
      firstName: process.env.SUPERADMIN_FIRST_NAME || 'System',
      lastName: process.env.SUPERADMIN_LAST_NAME || 'Administrator',
      mobile:process.env.SUPERADMIN_MOBILE || '255748031817',
      email,
      password: hashedPassword,
      role: UserRole.SUPER_ADMIN,
      organisationId: null,
        isSuperAdmin: true,
      isActive: true,
    });

    await userRepository.save(superAdmin);

    console.log('SuperAdmin created successfully.');
  } catch (error) {
    console.error('SuperAdmin seeding failed:', error);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

seedSuperAdmin();