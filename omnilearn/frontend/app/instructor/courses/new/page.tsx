'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/Card';
import { 
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudArrowUpIcon,
  DocumentTextIcon,
  PlayIcon,
  TagIcon,
  CurrencyDollarIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';

interface CourseFormData {
  // Basic Info
  title: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  language: string;
  
  // Pricing
  price: number;
  discountPrice?: number;
  
  // Content
  learningOutcomes: string[];
  requirements: string[];
  targetAudience: string[];
  tags: string[];
  
  // Settings
  passingGrade: number;
  certificateEnabled: boolean;
  
  // Media
  thumbnail?: File;
  previewVideo?: File;
}

const STEPS = [
  { id: 1, name: 'Basic Info', description: 'Course title, description and category' },
  { id: 2, name: 'Content', description: 'Learning outcomes and requirements' },
  { id: 3, name: 'Pricing', description: 'Set your course price' },
  { id: 4, name: 'Media', description: 'Upload thumbnail and preview video' },
  { id: 5, name: 'Settings', description: 'Configure course settings' },
  { id: 6, name: 'Review', description: 'Review and publish your course' }
];

export default function CreateCourse() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    shortDescription: '',
    description: '',
    categoryId: '',
    level: 'beginner',
    language: 'en',
    price: 0,
    learningOutcomes: [''],
    requirements: [''],
    targetAudience: [''],
    tags: [],
    passingGrade: 80,
    certificateEnabled: true,
  });
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!authLoading && user) {
      fetchCategories();
    }
  }, [authLoading, user]);

  const fetchCategories = async () => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      // Mock categories
      setCategories([
        { id: '1', name: 'Programming', slug: 'programming' },
        { id: '2', name: 'Design', slug: 'design' },
        { id: '3', name: 'Business', slug: 'business' },
        { id: '4', name: 'Marketing', slug: 'marketing' },
      ]);
    }
  };

  const updateFormData = (field: keyof CourseFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addListItem = (field: 'learningOutcomes' | 'requirements' | 'targetAudience') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const updateListItem = (field: 'learningOutcomes' | 'requirements' | 'targetAudience', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const removeListItem = (field: 'learningOutcomes' | 'requirements' | 'targetAudience', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.shortDescription.trim()) newErrors.shortDescription = 'Short description is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.categoryId) newErrors.categoryId = 'Category is required';
        break;
      
      case 2:
        if (formData.learningOutcomes.filter(outcome => outcome.trim()).length === 0) {
          newErrors.learningOutcomes = 'At least one learning outcome is required';
        }
        break;
      
      case 3:
        if (formData.price < 0) newErrors.price = 'Price cannot be negative';
        if (formData.discountPrice && formData.discountPrice >= formData.price) {
          newErrors.discountPrice = 'Discount price must be less than regular price';
        }
        break;
      
      case 5:
        if (formData.passingGrade < 0 || formData.passingGrade > 100) {
          newErrors.passingGrade = 'Passing grade must be between 0 and 100';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    setLoading(true);
    try {
      // TODO: Replace with actual API call
      const courseData = {
        ...formData,
        learningOutcomes: formData.learningOutcomes.filter(outcome => outcome.trim()),
        requirements: formData.requirements.filter(req => req.trim()),
        targetAudience: formData.targetAudience.filter(audience => audience.trim()),
      };

      console.log('Creating course:', courseData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      router.push('/instructor/courses');
    } catch (error) {
      console.error('Failed to create course:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <BasicInfoStep />;
      case 2:
        return <ContentStep />;
      case 3:
        return <PricingStep />;
      case 4:
        return <MediaStep />;
      case 5:
        return <SettingsStep />;
      case 6:
        return <ReviewStep />;
      default:
        return null;
    }
  };

  const BasicInfoStep = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Course Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => updateFormData('title', e.target.value)}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.title ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter your course title"
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Short Description *
        </label>
        <textarea
          value={formData.shortDescription}
          onChange={(e) => updateFormData('shortDescription', e.target.value)}
          rows={2}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.shortDescription ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Brief description for course listings"
        />
        {errors.shortDescription && <p className="mt-1 text-sm text-red-600">{errors.shortDescription}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Course Description *
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => updateFormData('description', e.target.value)}
          rows={6}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.description ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Detailed description of your course"
        />
        {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <select
            value={formData.categoryId}
            onChange={(e) => updateFormData('categoryId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.categoryId ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <p className="mt-1 text-sm text-red-600">{errors.categoryId}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Level
          </label>
          <select
            value={formData.level}
            onChange={(e) => updateFormData('level', e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Language
        </label>
        <select
          value={formData.language}
          onChange={(e) => updateFormData('language', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="en">English</option>
          <option value="id">Indonesian</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="de">German</option>
        </select>
      </div>
    </div>
  );

  const ContentStep = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Learning Outcomes *
        </label>
        <p className="text-sm text-gray-500 mb-3">
          What will students learn from this course?
        </p>
        {formData.learningOutcomes.map((outcome, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={outcome}
              onChange={(e) => updateListItem('learningOutcomes', index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`Learning outcome ${index + 1}`}
            />
            {formData.learningOutcomes.length > 1 && (
              <button
                type="button"
                onClick={() => removeListItem('learningOutcomes', index)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => addListItem('learningOutcomes')}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          + Add Learning Outcome
        </button>
        {errors.learningOutcomes && <p className="mt-1 text-sm text-red-600">{errors.learningOutcomes}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Requirements
        </label>
        <p className="text-sm text-gray-500 mb-3">
          What should students know before taking this course?
        </p>
        {formData.requirements.map((requirement, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={requirement}
              onChange={(e) => updateListItem('requirements', index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`Requirement ${index + 1}`}
            />
            {formData.requirements.length > 1 && (
              <button
                type="button"
                onClick={() => removeListItem('requirements', index)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => addListItem('requirements')}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          + Add Requirement
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Target Audience
        </label>
        <p className="text-sm text-gray-500 mb-3">
          Who is this course for?
        </p>
        {formData.targetAudience.map((audience, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={audience}
              onChange={(e) => updateListItem('targetAudience', index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`Target audience ${index + 1}`}
            />
            {formData.targetAudience.length > 1 && (
              <button
                type="button"
                onClick={() => removeListItem('targetAudience', index)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => addListItem('targetAudience')}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          + Add Target Audience
        </button>
      </div>
    </div>
  );

  const PricingStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Set Your Course Price</h3>
        <p className="text-sm text-gray-500 mb-6">
          Choose a price that reflects the value of your course. You can offer discounts later.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Regular Price *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => updateFormData('price', parseFloat(e.target.value) || 0)}
              className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.price ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Discount Price (Optional)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.discountPrice || ''}
              onChange={(e) => updateFormData('discountPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
              className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.discountPrice ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.discountPrice && <p className="mt-1 text-sm text-red-600">{errors.discountPrice}</p>}
          <p className="mt-1 text-sm text-gray-500">
            Leave empty if no discount
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Pricing Recommendations</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Consider your target audience's budget</li>
          <li>• Research similar courses in your category</li>
          <li>• You can adjust pricing after publishing</li>
          <li>• Platform commission: 15% of each sale</li>
        </ul>
      </div>

      {formData.price > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Revenue Breakdown</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Course Price:</span>
              <span>${formData.discountPrice || formData.price}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Commission (15%):</span>
              <span>-${((formData.discountPrice || formData.price) * 0.15).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-medium border-t border-gray-300 pt-2">
              <span>Your Earnings:</span>
              <span>${((formData.discountPrice || formData.price) * 0.85).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const MediaStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Course Media</h3>
        <p className="text-sm text-gray-500 mb-6">
          Upload a thumbnail and preview video to make your course more appealing.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Course Thumbnail
        </label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
          <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-600 mb-2">
            Click to upload or drag and drop
          </p>
          <p className="text-xs text-gray-500">
            PNG, JPG up to 2MB. Recommended: 1280x720
          </p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => updateFormData('thumbnail', e.target.files?.[0])}
            className="hidden"
            id="thumbnail-upload"
          />
          <label
            htmlFor="thumbnail-upload"
            className="mt-4 inline-block bg-white border border-gray-300 rounded-md px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Choose File
          </label>
        </div>
        {formData.thumbnail && (
          <p className="mt-2 text-sm text-green-600">
            ✓ {formData.thumbnail.name} selected
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Preview Video (Optional)
        </label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
          <PlayIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-600 mb-2">
            Upload a short preview video
          </p>
          <p className="text-xs text-gray-500">
            MP4, MOV up to 100MB. Keep it under 2 minutes
          </p>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => updateFormData('previewVideo', e.target.files?.[0])}
            className="hidden"
            id="video-upload"
          />
          <label
            htmlFor="video-upload"
            className="mt-4 inline-block bg-white border border-gray-300 rounded-md px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Choose File
          </label>
        </div>
        {formData.previewVideo && (
          <p className="mt-2 text-sm text-green-600">
            ✓ {formData.previewVideo.name} selected
          </p>
        )}
      </div>
    </div>
  );

  const SettingsStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Course Settings</h3>
        <p className="text-sm text-gray-500 mb-6">
          Configure how your course behaves and what features to enable.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Passing Grade (%)
        </label>
        <input
          type="number"
          min="0"
          max="100"
          value={formData.passingGrade}
          onChange={(e) => updateFormData('passingGrade', parseInt(e.target.value) || 0)}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.passingGrade ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.passingGrade && <p className="mt-1 text-sm text-red-600">{errors.passingGrade}</p>}
        <p className="mt-1 text-sm text-gray-500">
          Minimum score students need to pass the course
        </p>
      </div>

      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.certificateEnabled}
            onChange={(e) => updateFormData('certificateEnabled', e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm font-medium text-gray-700">
            Enable Course Certificate
          </span>
        </label>
        <p className="mt-1 text-sm text-gray-500">
          Students will receive a certificate upon course completion
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Course Tags
        </label>
        <input
          type="text"
          placeholder="Add tags separated by commas (e.g., react, javascript, frontend)"
          onChange={(e) => updateFormData('tags', e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <p className="mt-1 text-sm text-gray-500">
          Tags help students find your course
        </p>
      </div>
    </div>
  );

  const ReviewStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Review Your Course</h3>
        <p className="text-sm text-gray-500 mb-6">
          Please review all information before publishing your course.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Basic Information</h4>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-gray-500">Title:</dt>
                <dd className="text-gray-900">{formData.title}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Category:</dt>
                <dd className="text-gray-900">
                  {categories.find(c => c.id === formData.categoryId)?.name || 'Not selected'}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Level:</dt>
                <dd className="text-gray-900 capitalize">{formData.level}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Language:</dt>
                <dd className="text-gray-900">{formData.language}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Pricing & Settings</h4>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-gray-500">Price:</dt>
                <dd className="text-gray-900">
                  ${formData.discountPrice || formData.price}
                  {formData.discountPrice && (
                    <span className="ml-2 text-gray-500 line-through">${formData.price}</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Passing Grade:</dt>
                <dd className="text-gray-900">{formData.passingGrade}%</dd>
              </div>
              <div>
                <dt className="text-gray-500">Certificate:</dt>
                <dd className="text-gray-900">{formData.certificateEnabled ? 'Enabled' : 'Disabled'}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="font-medium text-gray-900 mb-3">Course Content</h4>
          <div className="space-y-4">
            <div>
              <h5 className="text-sm font-medium text-gray-700">Learning Outcomes:</h5>
              <ul className="mt-1 space-y-1">
                {formData.learningOutcomes.filter(outcome => outcome.trim()).map((outcome, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start">
                    <CheckIcon className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>

            {formData.requirements.filter(req => req.trim()).length > 0 && (
              <div>
                <h5 className="text-sm font-medium text-gray-700">Requirements:</h5>
                <ul className="mt-1 space-y-1">
                  {formData.requirements.filter(req => req.trim()).map((requirement, index) => (
                    <li key={index} className="text-sm text-gray-600">• {requirement}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-yellow-900 mb-2">Next Steps</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Your course will be created as a draft</li>
          <li>• Add lessons and content to complete your course</li>
          <li>• Preview and test your course before publishing</li>
          <li>• Submit for review when ready to go live</li>
        </ul>
      </div>
    </div>
  );

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Course</h1>
          <p className="text-gray-600 mt-2">Follow the steps below to create your course</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep > step.id
                      ? 'bg-green-500 text-white'
                      : currentStep === step.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {currentStep > step.id ? (
                    <CheckIcon className="w-5 h-5" />
                  ) : (
                    step.id
                  )}
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`w-12 h-1 mx-2 ${
                      currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {STEPS[currentStep - 1].name}
            </h2>
            <p className="text-gray-600">{STEPS[currentStep - 1].description}</p>
          </div>
        </div>

        {/* Form Content */}
        <Card className="p-8 mb-8">
          {renderStepContent()}
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium ${
              currentStep === 1
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <ChevronLeftIcon className="w-5 h-5 mr-2" />
            Previous
          </button>

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Next
              <ChevronRightIcon className="w-5 h-5 ml-2" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Course'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}