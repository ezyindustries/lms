import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAIEntities1737600000000 implements MigrationInterface {
  name = 'CreateAIEntities1737600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable pgvector extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS vector`);

    // Create conversations table
    await queryRunner.query(`
      CREATE TABLE "conversations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying NOT NULL,
        "context" text NOT NULL,
        "metadata" jsonb,
        "user_id" uuid NOT NULL,
        "course_id" uuid,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_conversations" PRIMARY KEY ("id")
      )
    `);

    // Create messages table
    await queryRunner.query(`
      CREATE TYPE "message_role_enum" AS ENUM('user', 'assistant', 'system');
    `);

    await queryRunner.query(`
      CREATE TYPE "message_type_enum" AS ENUM('text', 'code', 'pdf_analysis', 'quiz_help', 'study_suggestion');
    `);

    await queryRunner.query(`
      CREATE TABLE "messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "content" text NOT NULL,
        "role" "message_role_enum" NOT NULL,
        "type" "message_type_enum" NOT NULL DEFAULT 'text',
        "metadata" jsonb,
        "citation_sources" text,
        "token_count" integer NOT NULL DEFAULT 0,
        "cost" numeric(10,2),
        "conversation_id" uuid NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_messages" PRIMARY KEY ("id")
      )
    `);

    // Create message feedback table
    await queryRunner.query(`
      CREATE TYPE "feedback_type_enum" AS ENUM('thumbs_up', 'thumbs_down', 'helpful', 'not_helpful', 'accurate', 'inaccurate');
    `);

    await queryRunner.query(`
      CREATE TABLE "message_feedback" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "type" "feedback_type_enum" NOT NULL,
        "comment" text,
        "rating" integer,
        "message_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_message_feedback" PRIMARY KEY ("id")
      )
    `);

    // Create AI documents table
    await queryRunner.query(`
      CREATE TYPE "document_type_enum" AS ENUM('pdf', 'text', 'video_transcript', 'lesson_content');
    `);

    await queryRunner.query(`
      CREATE TYPE "processing_status_enum" AS ENUM('pending', 'processing', 'completed', 'failed');
    `);

    await queryRunner.query(`
      CREATE TABLE "ai_documents" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "filename" character varying NOT NULL,
        "original_path" character varying NOT NULL,
        "type" "document_type_enum" NOT NULL,
        "status" "processing_status_enum" NOT NULL DEFAULT 'pending',
        "extracted_text" text,
        "chunk_count" integer NOT NULL DEFAULT 0,
        "metadata" jsonb,
        "uploaded_by" uuid NOT NULL,
        "course_id" uuid,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ai_documents" PRIMARY KEY ("id")
      )
    `);

    // Create vector chunks table
    await queryRunner.query(`
      CREATE TABLE "vector_chunks" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "content" text NOT NULL,
        "embedding" vector(1536) NOT NULL,
        "metadata" jsonb,
        "chunk_index" integer NOT NULL,
        "start_position" integer NOT NULL,
        "end_position" integer NOT NULL,
        "document_id" uuid NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_vector_chunks" PRIMARY KEY ("id")
      )
    `);

    // Create AI usage table
    await queryRunner.query(`
      CREATE TYPE "usage_type_enum" AS ENUM('chat', 'document_processing', 'quiz_help', 'code_review', 'study_suggestions');
    `);

    await queryRunner.query(`
      CREATE TABLE "ai_usage" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "type" "usage_type_enum" NOT NULL,
        "input_tokens" integer NOT NULL,
        "output_tokens" integer NOT NULL,
        "cost" numeric(10,2) NOT NULL,
        "model" character varying NOT NULL,
        "metadata" jsonb,
        "user_id" uuid NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ai_usage" PRIMARY KEY ("id")
      )
    `);

    // Add foreign key constraints
    await queryRunner.query(`
      ALTER TABLE "conversations" 
      ADD CONSTRAINT "FK_conversations_user" 
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "conversations" 
      ADD CONSTRAINT "FK_conversations_course" 
      FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "messages" 
      ADD CONSTRAINT "FK_messages_conversation" 
      FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "message_feedback" 
      ADD CONSTRAINT "FK_message_feedback_message" 
      FOREIGN KEY ("message_id") REFERENCES "messages"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "message_feedback" 
      ADD CONSTRAINT "FK_message_feedback_user" 
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "ai_documents" 
      ADD CONSTRAINT "FK_ai_documents_user" 
      FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "ai_documents" 
      ADD CONSTRAINT "FK_ai_documents_course" 
      FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "vector_chunks" 
      ADD CONSTRAINT "FK_vector_chunks_document" 
      FOREIGN KEY ("document_id") REFERENCES "ai_documents"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "ai_usage" 
      ADD CONSTRAINT "FK_ai_usage_user" 
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    // Create indexes for performance
    await queryRunner.query(`CREATE INDEX "IDX_conversations_user_id" ON "conversations" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_conversations_course_id" ON "conversations" ("course_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_conversations_created_at" ON "conversations" ("created_at")`);

    await queryRunner.query(`CREATE INDEX "IDX_messages_conversation_id" ON "messages" ("conversation_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_messages_created_at" ON "messages" ("created_at")`);

    await queryRunner.query(`CREATE INDEX "IDX_message_feedback_message_id" ON "message_feedback" ("message_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_message_feedback_user_id" ON "message_feedback" ("user_id")`);

    await queryRunner.query(`CREATE INDEX "IDX_ai_documents_user_id" ON "ai_documents" ("uploaded_by")`);
    await queryRunner.query(`CREATE INDEX "IDX_ai_documents_course_id" ON "ai_documents" ("course_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_ai_documents_status" ON "ai_documents" ("status")`);

    await queryRunner.query(`CREATE INDEX "IDX_vector_chunks_document_id" ON "vector_chunks" ("document_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_vector_chunks_embedding" ON "vector_chunks" USING ivfflat ("embedding" vector_cosine_ops)`);

    await queryRunner.query(`CREATE INDEX "IDX_ai_usage_user_id" ON "ai_usage" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_ai_usage_created_at" ON "ai_usage" ("created_at")`);
    await queryRunner.query(`CREATE INDEX "IDX_ai_usage_type" ON "ai_usage" ("type")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_ai_usage_type"`);
    await queryRunner.query(`DROP INDEX "IDX_ai_usage_created_at"`);
    await queryRunner.query(`DROP INDEX "IDX_ai_usage_user_id"`);
    await queryRunner.query(`DROP INDEX "IDX_vector_chunks_embedding"`);
    await queryRunner.query(`DROP INDEX "IDX_vector_chunks_document_id"`);
    await queryRunner.query(`DROP INDEX "IDX_ai_documents_status"`);
    await queryRunner.query(`DROP INDEX "IDX_ai_documents_course_id"`);
    await queryRunner.query(`DROP INDEX "IDX_ai_documents_user_id"`);
    await queryRunner.query(`DROP INDEX "IDX_message_feedback_user_id"`);
    await queryRunner.query(`DROP INDEX "IDX_message_feedback_message_id"`);
    await queryRunner.query(`DROP INDEX "IDX_messages_created_at"`);
    await queryRunner.query(`DROP INDEX "IDX_messages_conversation_id"`);
    await queryRunner.query(`DROP INDEX "IDX_conversations_created_at"`);
    await queryRunner.query(`DROP INDEX "IDX_conversations_course_id"`);
    await queryRunner.query(`DROP INDEX "IDX_conversations_user_id"`);

    // Drop foreign key constraints
    await queryRunner.query(`ALTER TABLE "ai_usage" DROP CONSTRAINT "FK_ai_usage_user"`);
    await queryRunner.query(`ALTER TABLE "vector_chunks" DROP CONSTRAINT "FK_vector_chunks_document"`);
    await queryRunner.query(`ALTER TABLE "ai_documents" DROP CONSTRAINT "FK_ai_documents_course"`);
    await queryRunner.query(`ALTER TABLE "ai_documents" DROP CONSTRAINT "FK_ai_documents_user"`);
    await queryRunner.query(`ALTER TABLE "message_feedback" DROP CONSTRAINT "FK_message_feedback_user"`);
    await queryRunner.query(`ALTER TABLE "message_feedback" DROP CONSTRAINT "FK_message_feedback_message"`);
    await queryRunner.query(`ALTER TABLE "messages" DROP CONSTRAINT "FK_messages_conversation"`);
    await queryRunner.query(`ALTER TABLE "conversations" DROP CONSTRAINT "FK_conversations_course"`);
    await queryRunner.query(`ALTER TABLE "conversations" DROP CONSTRAINT "FK_conversations_user"`);

    // Drop tables
    await queryRunner.query(`DROP TABLE "ai_usage"`);
    await queryRunner.query(`DROP TABLE "vector_chunks"`);
    await queryRunner.query(`DROP TABLE "ai_documents"`);
    await queryRunner.query(`DROP TABLE "message_feedback"`);
    await queryRunner.query(`DROP TABLE "messages"`);
    await queryRunner.query(`DROP TABLE "conversations"`);

    // Drop enums
    await queryRunner.query(`DROP TYPE "usage_type_enum"`);
    await queryRunner.query(`DROP TYPE "processing_status_enum"`);
    await queryRunner.query(`DROP TYPE "document_type_enum"`);
    await queryRunner.query(`DROP TYPE "feedback_type_enum"`);
    await queryRunner.query(`DROP TYPE "message_type_enum"`);
    await queryRunner.query(`DROP TYPE "message_role_enum"`);
  }
}