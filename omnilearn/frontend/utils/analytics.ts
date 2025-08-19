declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event' | 'js',
      targetId: string | Date,
      config?: any
    ) => void;
  }
}

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID

export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_TRACKING_ID!, {
      page_location: url,
    })
  }
}

export const event = (
  action: string,
  category: string,
  label?: string,
  value?: number
) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    })
  }
}

// Specific tracking functions for common events
export const trackCourseView = (courseId: string, courseTitle: string) => {
  event('view_course', 'engagement', `${courseId}-${courseTitle}`)
}

export const trackCourseEnroll = (courseId: string, courseTitle: string, price: number) => {
  event('course_enrollment', 'conversion', `${courseId}-${courseTitle}`, price)
}

export const trackSearch = (searchTerm: string, resultCount: number) => {
  event('search', 'engagement', searchTerm, resultCount)
}

export const trackCategoryView = (categoryId: string, categoryName: string) => {
  event('view_category', 'engagement', `${categoryId}-${categoryName}`)
}

export const trackWishlistAdd = (courseId: string, courseTitle: string) => {
  event('add_to_wishlist', 'engagement', `${courseId}-${courseTitle}`)
}

export const trackWishlistRemove = (courseId: string, courseTitle: string) => {
  event('remove_from_wishlist', 'engagement', `${courseId}-${courseTitle}`)
}

export const trackCartAdd = (courseId: string, courseTitle: string, price: number) => {
  event('add_to_cart', 'conversion', `${courseId}-${courseTitle}`, price)
}

export const trackCartRemove = (courseId: string, courseTitle: string) => {
  event('remove_from_cart', 'conversion', `${courseId}-${courseTitle}`)
}

export const trackVideoProgress = (courseId: string, lessonId: string, progressPercent: number) => {
  event('video_progress', 'engagement', `${courseId}-${lessonId}`, progressPercent)
}

export const trackQuizCompletion = (courseId: string, quizId: string, score: number) => {
  event('quiz_completion', 'engagement', `${courseId}-${quizId}`, score)
}

export const trackCourseCompletion = (courseId: string, courseTitle: string) => {
  event('course_completion', 'achievement', `${courseId}-${courseTitle}`)
}

export const trackDownload = (fileName: string, fileType: string) => {
  event('file_download', 'engagement', `${fileType}-${fileName}`)
}

export const trackNewsletterSignup = (source: string) => {
  event('newsletter_signup', 'conversion', source)
}

export const trackSocialShare = (platform: string, contentType: string, contentId: string) => {
  event('social_share', 'engagement', `${platform}-${contentType}-${contentId}`)
}

export const trackOutboundLink = (url: string, linkText: string) => {
  event('outbound_link', 'navigation', `${url}-${linkText}`)
}

export const trackError = (errorType: string, errorMessage: string, page: string) => {
  event('error', 'technical', `${errorType}-${page}-${errorMessage}`)
}

// E-commerce tracking
export const trackPurchase = (
  transactionId: string,
  value: number,
  currency: string,
  items: Array<{
    item_id: string;
    item_name: string;
    category: string;
    price: number;
    quantity: number;
  }>
) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: transactionId,
      value: value,
      currency: currency,
      items: items,
    })
  }
}

// Performance tracking
export const trackPerformance = (metricName: string, value: number) => {
  event('performance', 'technical', metricName, Math.round(value))
}

// User engagement tracking
export const trackTimeOnPage = (page: string, timeInSeconds: number) => {
  event('time_on_page', 'engagement', page, Math.round(timeInSeconds))
}

export const trackScrollDepth = (page: string, scrollPercent: number) => {
  if (scrollPercent === 25 || scrollPercent === 50 || scrollPercent === 75 || scrollPercent === 100) {
    event('scroll_depth', 'engagement', page, scrollPercent)
  }
}