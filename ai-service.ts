import { Notice } from 'obsidian';
import { AISettings } from './settings';

export interface AIResponse {
    success: boolean;
    content: string;
    error?: string;
}

export interface ContextInfo {
    noteTitle?: string;
    tags?: string[];
    notePrefix?: string;
    selectedText?: string;
}

export class AIService {
    private settings: AISettings;

    constructor(settings: AISettings) {
        this.settings = settings;
    }

    updateSettings(settings: AISettings) {
        this.settings = settings;
    }

    /**
     * Generate AI response using the configured provider
     */
    async generateResponse(
        promptTemplate: string, 
        userInput: string, 
        context?: ContextInfo,
        customPrompt?: string
    ): Promise<AIResponse> {
        try {
            // Build the complete prompt
            const fullPrompt = this.buildPrompt(promptTemplate, userInput, context, customPrompt);
            
            // Call the appropriate AI service
            if (this.settings.provider === 'ollama') {
                return await this.callOllama(fullPrompt);
            } else {
                return await this.callOpenAI(fullPrompt);
            }
        } catch (error) {
            console.error('AI Service Error:', error);
            return {
                success: false,
                content: '',
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }

    /**
     * Build the complete prompt with context injection
     */
    private buildPrompt(
        template: string, 
        userInput: string, 
        context?: ContextInfo,
        customPrompt?: string
    ): string {
        // Use custom prompt if provided, otherwise use template
        let prompt = customPrompt || template;
        
        // Replace placeholders
        prompt = prompt.replace(/{content}/g, userInput);
        prompt = prompt.replace(/{question}/g, userInput);
        prompt = prompt.replace(/{request}/g, userInput);
        
        // Add context if available
        if (context) {
            let contextString = '';
            
            if (this.settings.includeNoteTitle && context.noteTitle) {
                contextString += `Note Title: "${context.noteTitle}"\n`;
            }
            
            if (this.settings.includeTags && context.tags && context.tags.length > 0) {
                contextString += `Tags: ${context.tags.map(tag => `#${tag}`).join(', ')}\n`;
            }
            
            if (this.settings.includeNotePrefix && context.notePrefix) {
                contextString += `Note Context: ${context.notePrefix}\n`;
            }
            
            if (contextString) {
                prompt = `Context:\n${contextString}\nTask: ${prompt}`;
            }
        }
        
        // Truncate if exceeds context window
        if (prompt.length > this.settings.contextWindow) {
            prompt = prompt.substring(0, this.settings.contextWindow) + '...[truncated]';
        }
        
        return prompt;
    }

    /**
     * Call Ollama API
     */
    private async callOllama(prompt: string): Promise<AIResponse> {
        try {
            const response = await fetch(`${this.settings.ollamaEndpoint}/api/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: this.settings.ollamaModel,
                    prompt: prompt,
                    stream: false,
                    options: {
                        temperature: this.settings.temperature,
                        num_predict: this.settings.maxTokens,
                        top_k: this.settings.topK > 0 ? this.settings.topK : undefined,
                        top_p: this.settings.topP,
                        repeat_penalty: this.settings.repeatPenalty,
                        num_ctx: Math.min(this.settings.contextWindow * 4, 32768), // Convert chars to tokens (rough estimate)
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (!data.response) {
                throw new Error('No response from Ollama');
            }

            return {
                success: true,
                content: data.response.trim()
            };
        } catch (error) {
            console.error('Ollama Error:', error);
            
            // Show user-friendly error
            if (error instanceof TypeError && error.message.includes('fetch')) {
                new Notice('❌ Could not connect to Ollama. Make sure Ollama is running on ' + this.settings.ollamaEndpoint);
                return {
                    success: false,
                    content: '',
                    error: 'Could not connect to Ollama server. Please check if Ollama is running.'
                };
            }
            
            return {
                success: false,
                content: '',
                error: error instanceof Error ? error.message : 'Unknown Ollama error'
            };
        }
    }

    /**
     * Call OpenAI API
     */
    private async callOpenAI(prompt: string): Promise<AIResponse> {
        try {
            if (!this.settings.openaiApiKey) {
                throw new Error('OpenAI API key not configured');
            }

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.settings.openaiApiKey}`
                },
                body: JSON.stringify({
                    model: this.settings.openaiModel,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: this.settings.temperature,
                    max_tokens: this.settings.maxTokens,
                    top_p: this.settings.topP,
                    frequency_penalty: Math.max(0, (this.settings.repeatPenalty - 1) * 2), // Convert repeat penalty to frequency penalty
                    presence_penalty: Math.max(0, (this.settings.repeatPenalty - 1) * 1.5)
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || response.statusText}`);
            }

            const data = await response.json();
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Invalid response from OpenAI');
            }

            return {
                success: true,
                content: data.choices[0].message.content.trim()
            };
        } catch (error) {
            console.error('OpenAI Error:', error);
            return {
                success: false,
                content: '',
                error: error instanceof Error ? error.message : 'Unknown OpenAI error'
            };
        }
    }

    /**
     * Test connection to the configured AI provider
     */
    async testConnection(): Promise<{ success: boolean; message: string }> {
        try {
            const testPrompt = 'Say "Connection successful" and nothing else.';
            const response = await this.generateResponse('', testPrompt);
            
            if (response.success) {
                return {
                    success: true,
                    message: `✅ ${this.settings.provider === 'ollama' ? 'Ollama' : 'OpenAI'} connection successful!`
                };
            } else {
                return {
                    success: false,
                    message: `❌ Connection failed: ${response.error}`
                };
            }
        } catch (error) {
            return {
                success: false,
                message: `❌ Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }
}
