'use client';

import { useState } from 'react';
import { z } from 'zod';

// Form validation schema
const FormSchema = z.object({
  toolName: z.string().min(1, 'Tool name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  intendedUse: z.string().min(5, 'Intended use must be specified'),
  dataSensitivity: z.enum(['Low', 'Medium', 'High'], {
    errorMap: () => ({ message: 'Please select data sensitivity level' })
  }),
  modelProvider: z.string().optional(),
  redTeamEvidence: z.string().optional(),
  contactEmail: z.string().email('Valid email address is required'),
});

type FormData = z.infer<typeof FormSchema>;

interface UploadFormProps {
  onSubmissionStart: () => void;
  onSubmissionComplete: (data: any) => void;
}

export default function UploadForm({ onSubmissionStart, onSubmissionComplete }: UploadFormProps) {
  const [formData, setFormData] = useState<FormData>({
    toolName: '',
    description: '',
    intendedUse: '',
    dataSensitivity: 'Low',
    modelProvider: '',
    redTeamEvidence: '',
    contactEmail: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate form data
      const validatedData = FormSchema.parse(formData);
      
      setIsSubmitting(true);
      onSubmissionStart();
      setErrors({});

      // Submit to API
      const response = await fetch('/api/scorecard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validatedData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate scorecard');
      }

      onSubmissionComplete(result.data);

    } catch (error) {
      if (error instanceof z.ZodError) {
        // Handle validation errors
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path.length > 0) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(fieldErrors);
      } else {
        console.error('Submission error:', error);
        setErrors({ submit: error instanceof Error ? error.message : 'An unexpected error occurred' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tool Name */}
      <div>
        <label htmlFor="toolName" className="block text-sm font-medium text-gray-700 mb-1">
          Tool Name *
        </label>
        <input
          type="text"
          id="toolName"
          name="toolName"
          value={formData.toolName}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 focus:border-gray-600"
          placeholder="e.g., ChatGPT Enterprise, AWS Bedrock, Custom ML Model"
        />
        {errors.toolName && (
          <p className="mt-1 text-sm text-red-600">{errors.toolName}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Tool Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 focus:border-gray-600"
          placeholder="Describe the AI tool, its capabilities, and how it works..."
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description}</p>
        )}
      </div>

      {/* Intended Use */}
      <div>
        <label htmlFor="intendedUse" className="block text-sm font-medium text-gray-700 mb-1">
          Intended Use *
        </label>
        <textarea
          id="intendedUse"
          name="intendedUse"
          value={formData.intendedUse}
          onChange={handleInputChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 focus:border-gray-600"
          placeholder="Describe how the tool will be used in your office, what decisions it will inform, etc."
        />
        {errors.intendedUse && (
          <p className="mt-1 text-sm text-red-600">{errors.intendedUse}</p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Data Sensitivity */}
        <div>
          <label htmlFor="dataSensitivity" className="block text-sm font-medium text-gray-700 mb-1">
            Data Sensitivity *
          </label>
          <select
            id="dataSensitivity"
            name="dataSensitivity"
            value={formData.dataSensitivity}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 focus:border-gray-600"
          >
            <option value="Low">Low - Public information only</option>
            <option value="Medium">Medium - Internal business data</option>
            <option value="High">High - Sensitive/confidential data</option>
          </select>
          {errors.dataSensitivity && (
            <p className="mt-1 text-sm text-red-600">{errors.dataSensitivity}</p>
          )}
        </div>

        {/* Model Provider */}
        <div>
          <label htmlFor="modelProvider" className="block text-sm font-medium text-gray-700 mb-1">
            Model/Provider (Optional)
          </label>
          <input
            type="text"
            id="modelProvider"
            name="modelProvider"
            value={formData.modelProvider}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 focus:border-gray-600"
            placeholder="e.g., OpenAI GPT-4, Anthropic Claude, Google PaLM"
          />
        </div>
      </div>

      {/* Red Team Evidence */}
      <div>
        <label htmlFor="redTeamEvidence" className="block text-sm font-medium text-gray-700 mb-1">
          Prior Red-Team Evidence (Optional)
        </label>
        <input
          type="url"
          id="redTeamEvidence"
          name="redTeamEvidence"
          value={formData.redTeamEvidence}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 focus:border-gray-600"
          placeholder="URL to security testing reports, evaluations, or documentation"
        />
        <p className="mt-1 text-sm text-gray-500">
          Link to any existing security assessments, penetration testing, or evaluation reports
        </p>
      </div>

      {/* Contact Email */}
      <div>
        <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-1">
          Contact Email *
        </label>
        <input
          type="email"
          id="contactEmail"
          name="contactEmail"
          value={formData.contactEmail}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-600 focus:border-gray-600"
          placeholder="your.email@house.gov or your.email@senate.gov"
        />
        {errors.contactEmail && (
          <p className="mt-1 text-sm text-red-600">{errors.contactEmail}</p>
        )}
      </div>

      {/* Submit Error */}
      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-sm text-red-600">{errors.submit}</p>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-3 bg-gray-800 text-white font-medium hover:bg-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Generating Scorecard...' : 'Generate Risk Scorecard'}
        </button>
      </div>

      <div className="text-sm text-gray-500 text-center">
        <p>
          * Required fields. Assessment typically takes 30-60 seconds to complete.
        </p>
      </div>
    </form>
  );
}
