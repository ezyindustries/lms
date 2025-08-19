import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDiscussionFeatures1737550000000 implements MigrationInterface {
  name = 'CreateDiscussionFeatures1737550000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create discussion_subscriptions table
    await queryRunner.query(`
      CREATE TABLE "discussion_subscriptions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "discussionId" uuid NOT NULL,
        "userId" uuid NOT NULL,
        "emailNotifications" boolean NOT NULL DEFAULT true,
        "inAppNotifications" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_discussion_subscriptions_discussionId_userId" UNIQUE ("discussionId", "userId"),
        CONSTRAINT "PK_discussion_subscriptions" PRIMARY KEY ("id")
      )
    `);

    // Create discussion_likes table
    await queryRunner.query(`
      CREATE TYPE "public"."discussion_likes_type_enum" AS ENUM('discussion', 'reply')
    `);

    await queryRunner.query(`
      CREATE TABLE "discussion_likes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "targetId" uuid NOT NULL,
        "type" "public"."discussion_likes_type_enum" NOT NULL,
        "userId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_discussion_likes_targetId_userId_type" UNIQUE ("targetId", "userId", "type"),
        CONSTRAINT "PK_discussion_likes" PRIMARY KEY ("id")
      )
    `);

    // Create indexes for discussion_subscriptions
    await queryRunner.query(`
      CREATE INDEX "IDX_discussion_subscriptions_discussionId" ON "discussion_subscriptions" ("discussionId")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_discussion_subscriptions_userId" ON "discussion_subscriptions" ("userId")
    `);

    // Create indexes for discussion_likes
    await queryRunner.query(`
      CREATE INDEX "IDX_discussion_likes_targetId_type" ON "discussion_likes" ("targetId", "type")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_discussion_likes_userId" ON "discussion_likes" ("userId")
    `);

    // Add foreign key constraints for discussion_subscriptions
    await queryRunner.query(`
      ALTER TABLE "discussion_subscriptions" 
      ADD CONSTRAINT "FK_discussion_subscriptions_discussionId" 
      FOREIGN KEY ("discussionId") REFERENCES "discussions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "discussion_subscriptions" 
      ADD CONSTRAINT "FK_discussion_subscriptions_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    // Add foreign key constraints for discussion_likes
    await queryRunner.query(`
      ALTER TABLE "discussion_likes" 
      ADD CONSTRAINT "FK_discussion_likes_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    // Note: We cannot add direct foreign key constraints for targetId in discussion_likes
    // because it can reference either discussions or discussion_replies
    // This will be handled at the application level
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints for discussion_likes
    await queryRunner.query(`
      ALTER TABLE "discussion_likes" DROP CONSTRAINT "FK_discussion_likes_userId"
    `);

    // Drop foreign key constraints for discussion_subscriptions
    await queryRunner.query(`
      ALTER TABLE "discussion_subscriptions" DROP CONSTRAINT "FK_discussion_subscriptions_userId"
    `);

    await queryRunner.query(`
      ALTER TABLE "discussion_subscriptions" DROP CONSTRAINT "FK_discussion_subscriptions_discussionId"
    `);

    // Drop indexes for discussion_likes
    await queryRunner.query(`
      DROP INDEX "public"."IDX_discussion_likes_userId"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."IDX_discussion_likes_targetId_type"
    `);

    // Drop indexes for discussion_subscriptions
    await queryRunner.query(`
      DROP INDEX "public"."IDX_discussion_subscriptions_userId"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."IDX_discussion_subscriptions_discussionId"
    `);

    // Drop tables
    await queryRunner.query(`DROP TABLE "discussion_likes"`);
    await queryRunner.query(`DROP TYPE "public"."discussion_likes_type_enum"`);
    await queryRunner.query(`DROP TABLE "discussion_subscriptions"`);
  }
}