import { MigrationInterface, QueryRunner, TableColumn, TableIndex } from 'typeorm';

export class AddAuth0IdToUser1737499600000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add auth0Id column
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'auth0Id',
        type: 'varchar',
        isNullable: true,
        isUnique: true,
      }),
    );

    // Add index for auth0Id
    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_users_auth0Id',
        columnNames: ['auth0Id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.dropIndex('users', 'IDX_users_auth0Id');

    // Drop column
    await queryRunner.dropColumn('users', 'auth0Id');
  }
}