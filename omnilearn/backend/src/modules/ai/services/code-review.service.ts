import { Injectable, Logger } from '@nestjs/common';
import { OpenAIService } from './openai.service';
import { 
  CodeReviewDto, 
  CodeReviewResponseDto, 
  ProgrammingLanguage, 
  ReviewType 
} from '../dto/code-review.dto';
import { UsageType } from '../entities/ai-usage.entity';

@Injectable()
export class CodeReviewService {
  private readonly logger = new Logger(CodeReviewService.name);

  constructor(private openaiService: OpenAIService) {}

  async reviewCode(
    userId: string,
    codeReviewDto: CodeReviewDto,
  ): Promise<CodeReviewResponseDto> {
    try {
      this.logger.log(`Processing code review request for ${codeReviewDto.language}`);

      const systemPrompt = await this.openaiService.generateSystemPrompt('code_review');
      const userPrompt = this.buildReviewPrompt(codeReviewDto);

      const response = await this.openaiService.chat(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        {
          userId,
          usageType: UsageType.CODE_REVIEW,
          temperature: 0.3, // Lower temperature for more consistent reviews
          maxTokens: 3000,
        },
      );

      // Parse the structured response
      const reviewResult = this.parseReviewResponse(response.content);
      
      return {
        assessment: reviewResult.assessment,
        issues: reviewResult.issues,
        strengths: reviewResult.strengths,
        suggestions: reviewResult.suggestions,
        improvedCode: reviewResult.improvedCode,
        qualityScore: reviewResult.qualityScore,
      };
    } catch (error) {
      this.logger.error('Error processing code review:', error);
      throw error;
    }
  }

  private buildReviewPrompt(codeReviewDto: CodeReviewDto): string {
    const languageSpecificGuidelines = this.getLanguageGuidelines(codeReviewDto.language);
    const reviewTypeGuidelines = this.getReviewTypeGuidelines(codeReviewDto.reviewType);

    return `Please review the following ${codeReviewDto.language} code with focus on ${codeReviewDto.reviewType}.

Code to review:
\`\`\`${codeReviewDto.language}
${codeReviewDto.code}
\`\`\`

${codeReviewDto.focusAreas ? `Specific areas to focus on: ${codeReviewDto.focusAreas}` : ''}
${codeReviewDto.context ? `Additional context: ${JSON.stringify(codeReviewDto.context)}` : ''}

Language-specific guidelines:
${languageSpecificGuidelines}

Review focus:
${reviewTypeGuidelines}

Please provide your response in the following JSON format:
{
  "assessment": "Overall assessment summary",
  "issues": [
    {
      "severity": "low|medium|high|critical",
      "type": "Issue category",
      "description": "Description of the issue",
      "lineNumber": 5,
      "suggestion": "How to fix this issue"
    }
  ],
  "strengths": ["List of positive aspects"],
  "suggestions": [
    {
      "category": "Category of improvement",
      "description": "Detailed suggestion",
      "example": "Optional code example"
    }
  ],
  "improvedCode": "Optional improved version of the code",
  "qualityScore": 8
}`;
  }

  private getLanguageGuidelines(language: ProgrammingLanguage): string {
    const guidelines = {
      [ProgrammingLanguage.JAVASCRIPT]: `
- Check for proper variable declarations (const, let vs var)
- Ensure proper function expressions and arrow functions usage
- Look for proper error handling with try-catch
- Check for modern ES6+ features usage
- Verify proper async/await usage`,

      [ProgrammingLanguage.TYPESCRIPT]: `
- Check for proper type annotations and interfaces
- Ensure strict type checking compliance
- Look for proper generic usage
- Verify proper import/export statements
- Check for proper use of TypeScript-specific features`,

      [ProgrammingLanguage.PYTHON]: `
- Follow PEP 8 style guidelines
- Check for proper function and variable naming (snake_case)
- Ensure proper exception handling
- Look for proper use of list comprehensions and generators
- Verify proper class structure and inheritance`,

      [ProgrammingLanguage.JAVA]: `
- Follow Java naming conventions (camelCase, PascalCase)
- Check for proper exception handling
- Ensure proper class design and inheritance
- Look for proper use of interfaces and abstract classes
- Verify thread safety where applicable`,

      [ProgrammingLanguage.CSHARP]: `
- Follow C# naming conventions
- Check for proper exception handling
- Ensure proper use of LINQ where appropriate
- Look for proper async/await usage
- Verify proper disposal of resources (using statements)`,

      [ProgrammingLanguage.CPP]: `
- Check for proper memory management
- Ensure proper use of smart pointers
- Look for potential memory leaks
- Verify proper RAII implementation
- Check for proper const-correctness`,

      [ProgrammingLanguage.GO]: `
- Follow Go formatting conventions (gofmt)
- Check for proper error handling patterns
- Ensure proper goroutine usage
- Look for proper channel usage
- Verify proper interface implementation`,

      [ProgrammingLanguage.RUST]: `
- Check for proper ownership and borrowing
- Ensure proper error handling with Result<T, E>
- Look for proper use of traits and lifetimes
- Verify memory safety
- Check for proper use of match expressions`,

      [ProgrammingLanguage.PHP]: `
- Follow PSR standards
- Check for proper error handling
- Ensure proper sanitization of user inputs
- Look for SQL injection vulnerabilities
- Verify proper class structure`,

      [ProgrammingLanguage.RUBY]: `
- Follow Ruby style guidelines
- Check for proper method naming (snake_case)
- Ensure proper use of blocks and iterators
- Look for proper exception handling
- Verify proper class and module structure`,

      [ProgrammingLanguage.OTHER]: `
- Check for general programming best practices
- Ensure proper error handling
- Look for code clarity and readability
- Verify proper function/method structure`,
    };

    return guidelines[language] || guidelines[ProgrammingLanguage.OTHER];
  }

  private getReviewTypeGuidelines(reviewType: ReviewType): string {
    const guidelines = {
      [ReviewType.GENERAL]: `
- Overall code quality and readability
- Proper naming conventions
- Code organization and structure
- Comment quality and documentation`,

      [ReviewType.SECURITY]: `
- Input validation and sanitization
- Authentication and authorization
- Cryptographic implementations
- Potential injection vulnerabilities
- Sensitive data handling`,

      [ReviewType.PERFORMANCE]: `
- Algorithm efficiency and complexity
- Memory usage optimization
- Database query optimization
- Caching strategies
- Resource utilization`,

      [ReviewType.BEST_PRACTICES]: `
- Design patterns implementation
- SOLID principles adherence
- DRY (Don't Repeat Yourself) principle
- Code reusability and maintainability
- Proper abstraction levels`,

      [ReviewType.BUG_DETECTION]: `
- Logic errors and edge cases
- Null pointer exceptions
- Array bounds checking
- Concurrency issues
- Error handling completeness`,

      [ReviewType.CODE_STYLE]: `
- Consistent formatting and indentation
- Naming convention compliance
- Code organization and file structure
- Comment style and documentation
- Import/include organization`,
    };

    return guidelines[reviewType];
  }

  private parseReviewResponse(responseContent: string): CodeReviewResponseDto {
    try {
      // Try to extract JSON from the response
      const jsonMatch = responseContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          assessment: parsed.assessment || 'Code review completed',
          issues: parsed.issues || [],
          strengths: parsed.strengths || [],
          suggestions: parsed.suggestions || [],
          improvedCode: parsed.improvedCode,
          qualityScore: parsed.qualityScore || 5,
        };
      }
    } catch (error) {
      this.logger.warn('Failed to parse structured review response, using fallback');
    }

    // Fallback parsing if JSON structure is not found
    return this.parsePlainTextReview(responseContent);
  }

  private parsePlainTextReview(content: string): CodeReviewResponseDto {
    // Simple fallback parsing for plain text responses
    const lines = content.split('\n');
    
    return {
      assessment: content.substring(0, 200) + '...',
      issues: this.extractIssues(content),
      strengths: this.extractStrengths(content),
      suggestions: this.extractSuggestions(content),
      qualityScore: 6, // Default score
    };
  }

  private extractIssues(content: string): any[] {
    // Simple pattern matching for common issue indicators
    const issuePatterns = [
      /(?:issue|problem|bug|error|warning):\s*(.+)/gi,
      /(?:line \d+):\s*(.+)/gi,
    ];

    const issues = [];
    issuePatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          issues.push({
            severity: 'medium',
            type: 'Code Quality',
            description: match,
            suggestion: 'Please review and improve this code section',
          });
        });
      }
    });

    return issues.slice(0, 5); // Limit to 5 issues
  }

  private extractStrengths(content: string): string[] {
    // Look for positive keywords
    const positivePatterns = [
      /(?:good|excellent|well|proper|correct)[\w\s]{1,50}/gi,
      /(?:strength|positive|advantage):\s*(.+)/gi,
    ];

    const strengths = [];
    positivePatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        strengths.push(...matches.slice(0, 3));
      }
    });

    return strengths.slice(0, 5);
  }

  private extractSuggestions(content: string): any[] {
    // Look for suggestion patterns
    const suggestionPatterns = [
      /(?:suggest|recommend|improve|consider):\s*(.+)/gi,
      /(?:should|could|might)[\w\s]{1,100}/gi,
    ];

    const suggestions = [];
    suggestionPatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          suggestions.push({
            category: 'Improvement',
            description: match,
          });
        });
      }
    });

    return suggestions.slice(0, 5);
  }

  async getCodeMetrics(code: string, language: ProgrammingLanguage): Promise<{
    lineCount: number;
    complexityScore: number;
    maintainabilityIndex: number;
    estimatedReviewTime: number;
  }> {
    const lines = code.split('\n');
    const lineCount = lines.length;
    
    // Simple complexity estimation based on keywords
    const complexityKeywords = ['if', 'else', 'for', 'while', 'switch', 'case', 'try', 'catch'];
    const complexityScore = complexityKeywords.reduce((score, keyword) => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      const matches = code.match(regex);
      return score + (matches ? matches.length : 0);
    }, 0);

    // Maintainability index (simplified calculation)
    const maintainabilityIndex = Math.max(0, 100 - (lineCount * 0.1) - (complexityScore * 2));
    
    // Estimated review time in minutes (1 minute per 10 lines, +1 minute per complexity point)
    const estimatedReviewTime = Math.ceil((lineCount / 10) + complexityScore);

    return {
      lineCount,
      complexityScore,
      maintainabilityIndex,
      estimatedReviewTime,
    };
  }
}