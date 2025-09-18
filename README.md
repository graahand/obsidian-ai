# Obsidian AI 🤖

> **Transform your Obsidian notes with local AI power**  
> Notion AI-like functionality using Ollama (local) or OpenAI, with zero bloat and maximum utility.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Obsidian](https://img.shields.io/badge/obsidian-v0.15.0+-purple.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Features

**6 Powerful AI Commands:**
- 📝 **Summarize** - Extract key points from any text
- 📊 **Table** - Convert lists/data into structured markdown tables  
- ✍️ **Rewrite** - Improve clarity and conciseness
- ❓ **Ask** - Q&A with AI about your notes
- ☑️ **Todo** - Extract actionable items as checklists
- 🎯 **Insert** - Generate custom content on demand

**Smart Context Injection:**
- Automatically includes note title, tags, and content
- Context-aware responses that understand your vault

**Privacy-First Design:**
- 🏠 **Local-first** with Ollama (recommended)
- 🔒 **Zero tracking** - your data never leaves your machine
- ☁️ **Optional OpenAI** fallback for cloud users

**Minimal UI Philosophy:**
- Native command palette integration
- Clean markdown output
- No floating panels or complexity

## 🚀 Quick Start

### 1. Install Ollama (Recommended)

**Linux/macOS:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Download from [ollama.com](https://ollama.com)

**Start Ollama and pull a model:**
```bash
# Start Ollama (usually runs automatically)
ollama serve

# Pull a fast, capable model (recommended)
ollama pull qwen2.5:3b

# Alternative models:
# ollama pull phi3          # Microsoft's model  
# ollama pull llama3.1:8b   # Larger, more capable
```

### 2. Install the Plugin

**Method 1: Manual Installation** (Current)
1. Download the latest release files: `main.js`, `manifest.json`, `styles.css`
2. Copy to `.obsidian/plugins/obsidian-ai/` in your vault
3. Enable in Settings → Community Plugins

**Method 2: Community Plugin Store** (Coming Soon)
- Search for "Obsidian AI" in the Community Plugin browser

### 3. Configure Settings

1. Go to Settings → Obsidian AI
2. Verify Ollama settings:
   - **Endpoint**: `http://localhost:11434` 
   - **Model**: `qwen2.5:3b` (or your downloaded model)
3. Test connection with the "Test AI connection" command

## 💡 Usage Examples

### 📝 Summarize
**Select text** → **Cmd/Ctrl+P** → **"Summarize selected text"**

*Input:*
```
Artificial intelligence (AI) is intelligence demonstrated by machines, in contrast to natural intelligence displayed by humans. Leading AI textbooks define the field as the study of "intelligent agents": any device that perceives its environment and takes actions that maximize its chance of achieving its goals. Colloquially, the term is often applied to the project of developing systems endowed with intellectual processes characteristic of humans, such as reasoning, discovering meaning, generalizing, and learning from past experience.
```

*Output:*
```markdown
• AI refers to machine intelligence that perceives environments and takes goal-oriented actions
• The field focuses on creating "intelligent agents" that can reason, learn, and generalize like humans  
• AI development aims to replicate human intellectual processes including reasoning and learning from experience
```

### 📊 Convert to Table
**Select list** → **"Convert to table"**

*Input:*
```
React - JavaScript library for UIs
Vue - Progressive JavaScript framework  
Angular - Full-featured web framework
Svelte - Compile-time framework
```

*Output:*
```markdown
| Framework | Description |
|-----------|-------------|
| React | JavaScript library for UIs |
| Vue | Progressive JavaScript framework |
| Angular | Full-featured web framework |
| Svelte | Compile-time framework |
```

### ❓ Ask AI
**Select context** → **"Ask AI about selection"** → *Type your question*

*Question:* "What are the main benefits of each framework?"
*AI Response includes your note context and answers specifically about your content.*

### 🎯 Insert Content
**Place cursor** → **"Insert AI-generated content"** → *"Table of common Git commands"*

Generates relevant content based on your request and note context.

## ⚙️ Configuration

### AI Provider Settings
- **Provider**: Choose between Ollama (local) or OpenAI
- **Ollama Endpoint**: Usually `http://localhost:11434`
- **Model**: Any model you've pulled with `ollama pull`

### Smart Context
- **Include Note Title**: ✅ Recommended for better context
- **Include Tags**: ✅ Helps AI understand note category  
- **Include Note Prefix**: ✅ Provides surrounding context
- **Prefix Length**: 100 chars (adjustable)

### Custom Prompts
All prompt templates are editable! Modify them in settings to match your writing style.

**Example Custom Summarize Prompt:**
```
Create a concise executive summary with:
1. Main insight
2. Key supporting points  
3. Actionable takeaways

Content: {content}
```

## 🔧 Troubleshooting

### "Could not connect to Ollama"
1. **Check Ollama is running**: `ollama list`
2. **Verify endpoint**: Settings should show `http://localhost:11434`
3. **Test manually**: `curl http://localhost:11434/api/generate -d '{"model":"qwen2.5:3b","prompt":"test"}'`

### "No response from AI"
1. **Verify model exists**: `ollama list` 
2. **Try pulling model again**: `ollama pull qwen2.5:3b`
3. **Check model name** in plugin settings matches exactly

### Poor AI Responses
1. **Try a larger model**: `ollama pull llama3.1:8b`
2. **Adjust prompts** in settings for your use case
3. **Include more context** - enable note title/tags/prefix

## 🛠 Development

**Build from source:**
```bash
git clone https://github.com/graahand/obsidian-ai
cd obsidian-ai
npm install
npm run build
```

**Project Structure:**
```
├── main.ts           # Core plugin logic & commands
├── ai-service.ts     # Ollama/OpenAI API integration  
├── settings.ts       # Configuration interface
├── manifest.json     # Plugin metadata
└── package.json      # Dependencies
```

## 📋 Roadmap

- [ ] **Community Plugin Store** submission
- [ ] **Custom slash commands** (`/summarize` directly in editor)
- [ ] **Model management** (download models from plugin)
- [ ] **Batch processing** (multiple files at once)
- [ ] **Template library** (community-shared prompts)

## 🤝 Contributing

Contributions welcome! This plugin is designed to be:
- **Minimal** - No bloat, maximum utility
- **Privacy-first** - Local processing by default
- **User-centric** - Solve real note-taking problems

**Ideas for contributions:**
- Additional AI providers (Anthropic Claude, local alternatives)  
- Improved prompt templates
- Better error handling
- Performance optimizations

## 📄 License

MIT License - see [LICENSE](LICENSE) file.

## 🙏 Acknowledgments

- **Obsidian** team for the excellent plugin API
- **Ollama** project for making local LLMs accessible  
- **Community** feedback and feature requests

---

**⭐ Star this repo** if Obsidian AI improves your note-taking workflow!
