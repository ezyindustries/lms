import { LessonPlayer } from '../../../components/lessons/LessonPlayer';

interface LessonPageProps {
  params: {
    lessonId: string;
  };
  searchParams: {
    courseId?: string;
  };
}

export default function LessonPage({ params, searchParams }: LessonPageProps) {
  return (
    <LessonPlayer
      lessonId={params.lessonId}
      courseId={searchParams.courseId}
    />
  );
}

export async function generateMetadata({ params }: LessonPageProps) {
  // You could fetch lesson data here to generate dynamic metadata
  return {
    title: 'Lesson - OmniLearn',
    description: 'Watch lessons and track your progress',
  };
}