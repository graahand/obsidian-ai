# Obsidian AI

Transform your Obsidian notes with local AI power. Notion AI-like functionality using Ollama (local) or OpenAI.

## Features

**AI Commands:**
- **Summarize** - Extract key points from any text
- **Table** - Convert lists/data into structured markdown tables  
- **Rewrite** - Improve clarity and conciseness
- **Ask** - Q&A with AI about your notes
- **Todo** - Extract actionable items as checklists
- **Insert** - Generate custom content on demand

**Smart Context:**
- Automatically includes note title, tags, and content
- Context-aware responses that understand your vault

**Privacy-First:**
- Local processing with Ollama (recommended)
- Zero tracking - your data never leaves your machine
- Optional OpenAI fallback for cloud users

## Installation

### 1. Install Ollama

**Linux/macOS:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:** Download from [ollama.com](https://ollama.com)

**Start Ollama and pull a model:**
```bash
ollama serve
ollama pull qwen2.5:3b
```

### 2. Install Plugin

1. Download `main.js`, `manifest.json`, `styles.css` from releases
2. Copy to `.obsidian/plugins/obsidian-ai/` in your vault
3. Enable in Settings → Community Plugins

### 3. Configure

1. Go to Settings → Obsidian AI
2. Set endpoint: `http://localhost:11434`
3. Set model: `qwen2.5:3b`
4. Test connection

## Usage

**Command Palette (Ctrl/Cmd+P):**
- "Summarize selected text"
- "Convert to table"
- "Rewrite text"
- "Ask AI about selection"
- "Extract todos from text"
- "Insert AI-generated content"

**Right-click Menu:**
- Select text → Right-click → Choose AI command

**Hotkeys (when text selected):**
- `Ctrl/Cmd+Shift+S` - Summarize
- `Ctrl/Cmd+Shift+R` - Rewrite
- `Ctrl/Cmd+Shift+T` - Convert to table
- `Ctrl/Cmd+Shift+A` - Ask question
- `Ctrl/Cmd+Shift+U` - Extract todos

## Configuration

**AI Provider:**
- Provider: Ollama (local) or OpenAI
- Ollama endpoint: `http://localhost:11434`
- Model: Any model installed with `ollama pull`

**Context Settings:**
- Include note title, tags, and content prefix
- Adjustable context length

**LLM Parameters:**
- Temperature: Creativity level (0.1-2.0)
- Max tokens: Response length limit
- Top K/P: Output variety control
- Repeat penalty: Reduce repetition

**Prompts:**
All prompt templates are customizable in settings.

## Troubleshooting

**Connection issues:**
```bash
# Check Ollama is running
ollama list

# Test API manually
curl http://localhost:11434/api/generate -d '{"model":"qwen2.5:3b","prompt":"test"}'
```

**No response:**
- Verify model exists: `ollama list`
- Re-download model: `ollama pull qwen2.5:3b`
- Check model name matches settings exactly

## Development

```bash
git clone https://github.com/graahand/obsidian-ai
cd obsidian-ai
npm install
npm run build
```

## License

MIT License - see [LICENSE](LICENSE) file.
