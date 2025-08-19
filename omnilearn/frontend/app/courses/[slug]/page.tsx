'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Head from 'next/head';
import { coursesService, Course, CoursePreview } from '@/services/courses.service';
import CourseCard from '@/components/courses/CourseCard';
import { 
  Play, 
  Clock, 
  Users, 
  Book, 
  Star, 
  Heart, 
  Share2, 
  CheckCircle,
  Globe,
  Award,
  Download,
  Infinity,
  Lock,
  PlayCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  ShoppingCart
} from 'lucide-react';
import Image from 'next/image';

interface CurriculumSection {
  sectionTitle: string;
  lessons: {
    id: string;
    title: string;
    duration: number;
    isFree: boolean;
    type: string;
  }[];
  isExpanded: boolean;
}

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [preview, setPreview] = useState<CoursePreview | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'instructor' | 'reviews'>('overview');
  const [curriculum, setCurriculum] = useState<CurriculumSection[]>([]);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (slug) {
      loadCourseData();
    }
  }, [slug]);

  const loadCourseData = async () => {
    try {
      setIsLoading(true);
      
      // Load course data
      const courseData = await coursesService.getCourseBySlug(slug);
      setCourse(courseData);

      // Load preview data and related courses
      const [previewData, related] = await Promise.all([
        coursesService.getCoursePreview(courseData.id),
        coursesService.getRelatedCourses(courseData.id, 4)
      ]);
      
      setPreview(previewData);
      setRelatedCourses(related);
      
      // Set up curriculum with expanded state
      const curriculumWithState = previewData.curriculum.map(section => ({
        ...section,
        isExpanded: false
      }));
      setCurriculum(curriculumWithState);

    } catch (error) {
      console.error('Error loading course:', error);
      // Handle 404 or other errors
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: fullStars }, (_, i) => (
          <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
        ))}
        {hasHalfStar && (
          <div className="relative">
            <Star className="w-5 h-5 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
            </div>
          </div>
        )}
        {Array.from({ length: emptyStars }, (_, i) => (
          <Star key={i} className="w-5 h-5 text-gray-300" />
        ))}
      </div>
    );
  };

  const toggleCurriculumSection = (index: number) => {
    setCurriculum(prev => prev.map((section, i) => 
      i === index ? { ...section, isExpanded: !section.isExpanded } : section
    ));
  };

  const handleEnroll = () => {
    // TODO: Implement enrollment logic
    console.log('Enrolling in course:', course?.id);
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    // TODO: Implement wishlist API
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: course?.title,
        text: course?.shortDescription,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-200"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-8 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
              <div className="lg:col-span-1">
                <div className="h-96 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course || !preview) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Course not found</h1>
          <p className="text-gray-600 mb-8">The course you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => router.push('/courses')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Browse All Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{course?.title} | OmniLearn</title>
        <meta name="description" content={course?.shortDescription || course?.description} />
        <meta name="keywords" content={course?.tags?.join(', ')} />
        
        {/* Open Graph */}
        <meta property="og:title" content={`${course?.title} | OmniLearn`} />
        <meta property="og:description" content={course?.shortDescription || course?.description} />
        <meta property="og:image" content={course?.thumbnail} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={typeof window !== 'undefined' ? window.location.href : ''} />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${course?.title} | OmniLearn`} />
        <meta name="twitter:description" content={course?.shortDescription || course?.description} />
        <meta name="twitter:image" content={course?.thumbnail} />
        
        {/* Course Schema.org structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Course",
              "name": course?.title,
              "description": course?.description,
              "provider": {
                "@type": "Organization",
                "name": "OmniLearn"
              },
              "instructor": {
                "@type": "Person",
                "name": `${preview?.instructor.firstName} ${preview?.instructor.lastName}`
              },
              "offers": {
                "@type": "Offer",
                "price": course?.discountPrice || course?.price,
                "priceCurrency": "IDR"
              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": course?.averageRating,
                "reviewCount": course?.totalRatings
              },
              "image": course?.thumbnail,
              "educationalLevel": course?.level,
              "inLanguage": course?.language || "id"
            })
          }}
        />
      </Head>
      
      <div className="min-h-screen bg-gray-50 pt-16">
      {/* Hero Section */}
      <section className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {/* Breadcrumb */}
              <nav className="mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-300">
                  <button onClick={() => router.push('/courses')} className="hover:text-white">
                    Courses
                  </button>
                  <span>/</span>
                  {course.category && (
                    <>
                      <span>{course.category.name}</span>
                      <span>/</span>
                    </>
                  )}
                  <span className="text-white">{course.title}</span>
                </div>
              </nav>

              <h1 className="text-3xl md:text-4xl font-bold mb-4">{course.title}</h1>
              <p className="text-xl text-gray-300 mb-6">{course.shortDescription}</p>

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  {getRatingStars(course.averageRating)}
                  <span className="font-medium">{course.averageRating.toFixed(1)}</span>
                  <span className="text-gray-300">({course.totalRatings} reviews)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{course.enrollmentCount} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{formatDuration(course.duration)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Book className="w-5 h-5" />
                  <span>{course.totalLessons} lessons</span>
                </div>
              </div>

              {/* Instructor */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center">
                  {preview.instructor.avatar ? (
                    <Image
                      src={preview.instructor.avatar}
                      alt={`${preview.instructor.firstName} ${preview.instructor.lastName}`}
                      width={48}
                      height={48}
                      className="rounded-full"
                    />
                  ) : (
                    <span className="text-lg font-medium">
                      {preview.instructor.firstName[0]}{preview.instructor.lastName[0]}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-medium">
                    {preview.instructor.firstName} {preview.instructor.lastName}
                  </p>
                  <p className="text-sm text-gray-300">
                    {preview.instructor.totalCourses} courses • {preview.instructor.totalStudents} students
                  </p>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {course.isFeatured && (
                  <span className="px-3 py-1 bg-yellow-500 text-yellow-900 rounded-full text-sm font-medium">
                    Featured
                  </span>
                )}
                {course.isTrending && (
                  <span className="px-3 py-1 bg-red-500 text-white rounded-full text-sm font-medium">
                    Trending
                  </span>
                )}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  course.level === 'beginner' ? 'bg-green-500 text-white' :
                  course.level === 'intermediate' ? 'bg-yellow-500 text-yellow-900' :
                  'bg-red-500 text-white'
                }`}>
                  {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                </span>
                {course.language && (
                  <span className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-medium">
                    {course.language}
                  </span>
                )}
              </div>
            </div>

            {/* Preview Video/Image */}
            <div className="lg:col-span-1">
              <div className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden">
                {course.thumbnail && (
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                )}
                {course.previewVideo && (
                  <button
                    onClick={() => setShowPreview(true)}
                    className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 hover:bg-opacity-40 transition-all"
                  >
                    <div className="w-16 h-16 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-gray-900 ml-1" />
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Navigation Tabs */}
            <div className="border-b border-gray-200 mb-8">
              <nav className="-mb-px flex space-x-8">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'curriculum', label: 'Curriculum' },
                  { id: 'instructor', label: 'Instructor' },
                  { id: 'reviews', label: 'Reviews' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Description */}
                  <div>
                    <h3 className="text-xl font-semibold mb-4">About this course</h3>
                    <div className="prose max-w-none">
                      <p className="text-gray-700 leading-relaxed">{course.description}</p>
                    </div>
                  </div>

                  {/* Learning Outcomes */}
                  {preview.learningOutcomes && preview.learningOutcomes.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4">What you'll learn</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {preview.learningOutcomes.map((outcome, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{outcome}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Requirements */}
                  {preview.requirements && preview.requirements.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4">Requirements</h3>
                      <ul className="space-y-2">
                        {preview.requirements.map((requirement, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-gray-700">{requirement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Target Audience */}
                  {preview.targetAudience && preview.targetAudience.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4">Who this course is for</h3>
                      <ul className="space-y-2">
                        {preview.targetAudience.map((audience, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-gray-700">{audience}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'curriculum' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold">Course content</h3>
                    <div className="text-sm text-gray-600">
                      {curriculum.length} sections • {course.totalLessons} lessons • {formatDuration(course.duration)} total length
                    </div>
                  </div>

                  <div className="space-y-4">
                    {curriculum.map((section, sectionIndex) => (
                      <div key={sectionIndex} className="border border-gray-200 rounded-lg">
                        <button
                          onClick={() => toggleCurriculumSection(sectionIndex)}
                          className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50"
                        >
                          <div>
                            <h4 className="font-medium text-gray-900">{section.sectionTitle}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {section.lessons.length} lessons • {formatDuration(section.lessons.reduce((acc, lesson) => acc + lesson.duration, 0))}
                            </p>
                          </div>
                          {section.isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          )}
                        </button>

                        {section.isExpanded && (
                          <div className="border-t border-gray-200">
                            {section.lessons.map((lesson, lessonIndex) => (
                              <div key={lessonIndex} className="p-4 border-b border-gray-100 last:border-b-0 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 flex items-center justify-center">
                                    {lesson.isFree ? (
                                      <PlayCircle className="w-5 h-5 text-blue-600" />
                                    ) : (
                                      <Lock className="w-5 h-5 text-gray-400" />
                                    )}
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-gray-900">{lesson.title}</h5>
                                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                                      <span className="flex items-center gap-1">
                                        {lesson.type === 'video' ? (
                                          <PlayCircle className="w-4 h-4" />
                                        ) : (
                                          <FileText className="w-4 h-4" />
                                        )}
                                        {lesson.type}
                                      </span>
                                      <span>{formatDuration(lesson.duration)}</span>
                                      {lesson.isFree && (
                                        <span className="text-green-600 font-medium">Free preview</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'instructor' && (
                <div>
                  <div className="flex items-start gap-6 mb-6">
                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                      {preview.instructor.avatar ? (
                        <Image
                          src={preview.instructor.avatar}
                          alt={`${preview.instructor.firstName} ${preview.instructor.lastName}`}
                          width={96}
                          height={96}
                          className="rounded-full"
                        />
                      ) : (
                        <span className="text-2xl font-medium text-gray-600">
                          {preview.instructor.firstName[0]}{preview.instructor.lastName[0]}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold mb-2">
                        {preview.instructor.firstName} {preview.instructor.lastName}
                      </h3>
                      <div className="flex items-center gap-6 text-sm text-gray-600 mb-4">
                        <span className="flex items-center gap-1">
                          <Book className="w-4 h-4" />
                          {preview.instructor.totalCourses} courses
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {preview.instructor.totalStudents} students
                        </span>
                      </div>
                      {preview.instructor.bio && (
                        <p className="text-gray-700 leading-relaxed">{preview.instructor.bio}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold">Student reviews</h3>
                    <div className="flex items-center gap-2">
                      {getRatingStars(course.averageRating)}
                      <span className="font-medium">{course.averageRating.toFixed(1)}</span>
                      <span className="text-gray-600">({course.totalRatings} reviews)</span>
                    </div>
                  </div>

                  {preview.recentReviews.length > 0 ? (
                    <div className="space-y-6">
                      {preview.recentReviews.map((review, index) => (
                        <div key={index} className="border-b border-gray-200 pb-6 last:border-b-0">
                          {/* Review content would go here */}
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium">U</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium">Anonymous User</span>
                                {getRatingStars(5)}
                              </div>
                              <p className="text-gray-700">Great course! Highly recommended.</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      No reviews yet. Be the first to review this course!
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-6">
              {/* Purchase Card */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {course.discountPrice ? (
                      <>
                        <span className="text-3xl font-bold text-gray-900">
                          {formatPrice(course.discountPrice)}
                        </span>
                        <span className="text-lg text-gray-500 line-through">
                          {formatPrice(course.price)}
                        </span>
                      </>
                    ) : (
                      <span className="text-3xl font-bold text-gray-900">
                        {course.price === 0 ? 'Free' : formatPrice(course.price)}
                      </span>
                    )}
                  </div>
                  {course.discountPrice && (
                    <p className="text-sm text-red-600 font-medium">
                      Save {Math.round(((course.price - course.discountPrice) / course.price) * 100)}%
                    </p>
                  )}
                </div>

                <button
                  onClick={handleEnroll}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors mb-3 flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Enroll Now
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={handleWishlist}
                    className={`flex-1 border border-gray-300 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                      isWishlisted 
                        ? 'bg-red-50 border-red-300 text-red-700' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                    {isWishlisted ? 'Saved' : 'Save'}
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex-1 border border-gray-300 py-2 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>

                <p className="text-sm text-gray-600 text-center mt-4">
                  30-day money-back guarantee
                </p>
              </div>

              {/* Course Includes */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4">This course includes:</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{formatDuration(course.duration)} on-demand video</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Book className="w-4 h-4 text-gray-400" />
                    <span>{course.totalLessons} lessons</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Download className="w-4 h-4 text-gray-400" />
                    <span>Downloadable resources</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Infinity className="w-4 h-4 text-gray-400" />
                    <span>Full lifetime access</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <span>Access on mobile and TV</span>
                  </div>
                  {course.certificateEnabled && (
                    <div className="flex items-center gap-3">
                      <Award className="w-4 h-4 text-gray-400" />
                      <span>Certificate of completion</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Tags */}
              {course.tags && course.tags.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Courses */}
        {relatedCourses.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Students also bought</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedCourses.map(relatedCourse => (
                <CourseCard key={relatedCourse.id} course={relatedCourse} />
              ))}
            </div>
          </section>
        )}
      </div>
      </div>
    </>
  );
}