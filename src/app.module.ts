import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Organisation } from './organisation/entities/organisation.entity';

import { OrganisationModule } from './organisation/organisation.module';
import { AuthModule } from './auth/auth.module';
import { TenancyModule } from './tenancy/tenancy.module';
import { InventoryModule } from './inventory/inventory.module';
import { UsersModule } from './users/users.module';
import { User } from './users/entities/users.entity';
import { EquipmentModule } from './Equipments/equipment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', 'src/.env'],
    }),

    // Main DataSource manages only public entities.
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_DATABASE'),

        schema: 'public',

        entities: [Organisation, User],

        synchronize: true,
      }),
    }),

    OrganisationModule,
    AuthModule,
    UsersModule,
    TenancyModule,
    InventoryModule,
    EquipmentModule,
  ],
})
export class AppModule {}