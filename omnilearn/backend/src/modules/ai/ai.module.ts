import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

// Entities
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';
import { MessageFeedback } from './entities/message-feedback.entity';
import { AiDocument } from './entities/document.entity';
import { VectorChunk } from './entities/vector-chunk.entity';
import { AiUsage } from './entities/ai-usage.entity';

// Related entities
import { User } from '../users/entities/user.entity';
import { Course } from '../courses/entities/course.entity';
import { Quiz } from '../quizzes/entities/quiz.entity';
import { QuizQuestion } from '../quizzes/entities/quiz-question.entity';
import { Enrollment } from '../enrollments/entities/enrollment.entity';
import { LessonProgress } from '../lessons/entities/lesson-progress.entity';
import { QuizAttempt } from '../quizzes/entities/quiz-attempt.entity';

// Services
import { AiService } from './services/ai.service';
import { OpenAIService } from './services/openai.service';
import { VectorService } from './services/vector.service';
import { DocumentProcessorService } from './services/document-processor.service';
import { QuizHelpService } from './services/quiz-help.service';
import { CodeReviewService } from './services/code-review.service';
import { StudySuggestionsService } from './services/study-suggestions.service';

// Controllers
import { AiController } from './controllers/ai.controller';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      // AI entities
      Conversation,
      Message,
      MessageFeedback,
      AiDocument,
      VectorChunk,
      AiUsage,
      // Related entities
      User,
      Course,
      Quiz,
      QuizQuestion,
      Enrollment,
      LessonProgress,
      QuizAttempt,
    ]),
  ],
  controllers: [AiController],
  providers: [
    AiService,
    OpenAIService,
    VectorService,
    DocumentProcessorService,
    QuizHelpService,
    CodeReviewService,
    StudySuggestionsService,
  ],
  exports: [
    AiService,
    OpenAIService,
    VectorService,
    DocumentProcessorService,
    QuizHelpService,
    CodeReviewService,
    StudySuggestionsService,
  ],
})
export class AiModule {}