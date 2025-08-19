import { MetadataRoute } from 'next'
import { coursesService } from '@/services/courses.service'
import { categoriesService } from '@/services/categories.service'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/courses`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/categories`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
  ]

  // Dynamic course pages
  let coursePages: MetadataRoute.Sitemap = []
  try {
    const coursesResponse = await coursesService.getCourses({ 
      limit: 1000,
      sortBy: 'newest',
      sortOrder: 'DESC' 
    })
    
    coursePages = coursesResponse.data.map(course => ({
      url: `${baseUrl}/courses/${course.slug}`,
      lastModified: new Date(course.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  } catch (error) {
    console.error('Error fetching courses for sitemap:', error)
  }

  // Dynamic category pages
  let categoryPages: MetadataRoute.Sitemap = []
  try {
    const categories = await categoriesService.getCategoriesWithCounts()
    
    categoryPages = categories.map(category => ({
      url: `${baseUrl}/courses?category=${category.id}`,
      lastModified: new Date(category.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))
  } catch (error) {
    console.error('Error fetching categories for sitemap:', error)
  }

  return [
    ...staticPages,
    ...coursePages,
    ...categoryPages,
  ]
}