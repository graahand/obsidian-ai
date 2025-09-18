#!/usr/bin/env node
/**
 * Simple test script to verify Ollama integration
 * Run: node test-ollama.js
 */

async function testOllama() {
    const endpoint = 'http://localhost:11434';
    const model = 'qwen2.5:3b';
    const testPrompt = 'Summarize this in one bullet point: JavaScript is a programming language used for web development.';

    console.log('🧪 Testing Ollama Integration...');
    console.log(`Endpoint: ${endpoint}`);
    console.log(`Model: ${model}`);
    console.log(`Prompt: ${testPrompt}`);
    console.log('');

    try {
        const response = await fetch(`${endpoint}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: model,
                prompt: testPrompt,
                stream: false,
                options: {
                    temperature: 0.7,
                    max_tokens: 100,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        
        console.log('✅ SUCCESS!');
        console.log('Response:', data.response);
        console.log('');
        console.log('🎉 Ollama integration is working! The plugin should work correctly.');
        
    } catch (error) {
        console.log('❌ ERROR:', error.message);
        console.log('');
        console.log('🔧 Troubleshooting:');
        console.log('1. Make sure Ollama is running: ollama serve');
        console.log(`2. Make sure the model is downloaded: ollama pull ${model}`);
        console.log('3. Check if Ollama is accessible: curl http://localhost:11434/api/tags');
    }
}

// Only run if called directly
if (require.main === module) {
    testOllama();
}
