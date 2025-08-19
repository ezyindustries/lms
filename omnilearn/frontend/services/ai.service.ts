import axios from 'axios';
import { 
  AiResponse, 
  AskAiRequest, 
  AiConversation, 
  QuizHelpRequest, 
  QuizHelpResponse,
  CodeReviewRequest,
  CodeReviewResponse,
  StudySuggestionsResponse,
  AiUsageStats,
  MessageFeedback
} from '../types/ai';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class AiService {
  private getAuthHeaders() {
    // This would get the token from your auth context
    const token = localStorage.getItem('authToken');
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  async askAi(request: AskAiRequest): Promise<AiResponse> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/ai/ask`,
        request,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error asking AI:', error);
      throw error;
    }
  }

  async getConversations(
    userId: string,
    page: number = 1,
    limit: number = 10,
    courseId?: string,
    search?: string
  ): Promise<{
    conversations: AiConversation[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (courseId) params.append('courseId', courseId);
      if (search) params.append('search', search);

      const response = await axios.get(
        `${API_BASE_URL}/ai/conversations/${userId}?${params.toString()}`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  }

  async deleteConversation(conversationId: string): Promise<void> {
    try {
      await axios.delete(
        `${API_BASE_URL}/ai/conversations/${conversationId}`,
        { headers: this.getAuthHeaders() }
      );
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  }

  async updateConversationTitle(conversationId: string, title: string): Promise<void> {
    try {
      await axios.put(
        `${API_BASE_URL}/ai/conversations/${conversationId}/title`,
        { title },
        { headers: this.getAuthHeaders() }
      );
    } catch (error) {
      console.error('Error updating conversation title:', error);
      throw error;
    }
  }

  async addFeedback(messageId: string, feedback: MessageFeedback): Promise<void> {
    try {
      await axios.post(
        `${API_BASE_URL}/ai/conversations/${messageId}/feedback`,
        feedback,
        { headers: this.getAuthHeaders() }
      );
    } catch (error) {
      console.error('Error adding feedback:', error);
      throw error;
    }
  }

  async getQuizHelp(request: QuizHelpRequest): Promise<QuizHelpResponse> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/ai/quiz-help/${request.quizId}`,
        {
          question: request.question,
          helpType: request.helpType,
          studentAnswer: request.studentAnswer,
          context: request.context,
        },
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error getting quiz help:', error);
      throw error;
    }
  }

  async reviewCode(request: CodeReviewRequest): Promise<CodeReviewResponse> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/ai/code-review`,
        request,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error reviewing code:', error);
      throw error;
    }
  }

  async getStudySuggestions(courseId: string, type?: string): Promise<StudySuggestionsResponse> {
    try {
      const params = type ? `?type=${type}` : '';
      const response = await axios.get(
        `${API_BASE_URL}/ai/suggestions/${courseId}${params}`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error getting study suggestions:', error);
      throw error;
    }
  }

  async uploadDocument(
    file: File,
    metadata: {
      filename: string;
      type: 'pdf' | 'text' | 'video_transcript' | 'lesson_content';
      courseId?: string;
    }
  ): Promise<{ documentId: string; status: string }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('metadata', JSON.stringify(metadata));

      const response = await axios.post(
        `${API_BASE_URL}/ai/upload-document`,
        formData,
        {
          headers: {
            ...this.getAuthHeaders(),
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  }

  async getUsageStats(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<AiUsageStats> {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate.toISOString());
      if (endDate) params.append('endDate', endDate.toISOString());

      const response = await axios.get(
        `${API_BASE_URL}/ai/usage/${userId}?${params.toString()}`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching usage stats:', error);
      throw error;
    }
  }

  async getAnalyticsDashboard(): Promise<any> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/ai/analytics/dashboard`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching analytics dashboard:', error);
      throw error;
    }
  }
}

export const aiService = new AiService();