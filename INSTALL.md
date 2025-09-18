# Installation Guide for Testing

## Testing the Plugin in Development

1. **Clone or download this repository**
2. **Build the plugin:**
   ```bash
   npm install
   npm run build
   ```

3. **Copy to your vault:**
   ```bash
   # Create plugin directory in your test vault
   mkdir -p /path/to/your/vault/.obsidian/plugins/obsidian-ai
   
   # Copy built files
   cp main.js manifest.json styles.css /path/to/your/vault/.obsidian/plugins/obsidian-ai/
   ```

4. **Enable in Obsidian:**
   - Settings → Community Plugins → Turn on Community plugins
   - Find "Obsidian AI" and enable it

## Setting up Ollama for Testing

1. **Install Ollama:**
   ```bash
   # Linux/macOS
   curl -fsSL https://ollama.com/install.sh | sh
   
   # Or download from https://ollama.com
   ```

2. **Start Ollama:**
   ```bash
   ollama serve
   ```

3. **Download a test model:**
   ```bash
   # Fast and lightweight (recommended for testing)
   ollama pull qwen2.5:3b
   
   # Alternative models:
   ollama pull phi3:mini    # Microsoft's small model
   ollama pull llama3.1:8b  # Larger but more capable
   ```

4. **Test Ollama is working:**
   ```bash
   curl http://localhost:11434/api/generate -d '{
     "model": "qwen2.5:3b",
     "prompt": "Say hello",
     "stream": false
   }'
   ```

## Testing the Plugin Commands

1. **Open Obsidian with your test vault**
2. **Create a test note with some content**
3. **Test each command:**
   - Select text → Cmd/Ctrl+P → "Summarize selected text"
   - Select a list → "Convert to table"  
   - Select text → "Rewrite text"
   - Select content → "Ask AI about selection"
   - Select text → "Extract todos from text"
   - Place cursor → "Insert AI-generated content"

## Plugin Settings

Go to Settings → Obsidian AI and verify:
- Provider: Ollama
- Endpoint: http://localhost:11434
- Model: qwen2.5:3b (or whatever you downloaded)
- Test the connection using "Test AI connection" command

## Development Mode

For development with auto-rebuild:
```bash
npm run dev
```

This watches for file changes and rebuilds automatically.
