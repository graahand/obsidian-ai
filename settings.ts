import { App, PluginSettingTab, Setting } from 'obsidian';
import ObsidianAIPlugin from './main';

export interface AISettings {
    // LLM Provider settings
    provider: 'ollama' | 'openai';
    
    // Ollama settings
    ollamaEndpoint: string;
    ollamaModel: string;
    
    // OpenAI settings (fallback)
    openaiApiKey: string;
    openaiModel: string;
    
    // LLM Parameters
    temperature: number;
    maxTokens: number;
    topK: number;
    topP: number;
    repeatPenalty: number;
    contextWindow: number;
    
    // Context settings
    includeNoteTitle: boolean;
    includeTags: boolean;
    includeNotePrefix: boolean;
    notePrefixLength: number;
    
    // Prompt templates
    promptTemplates: {
        summarize: string;
        table: string;
        rewrite: string;
        ask: string;
        todo: string;
        insert: string;
    };
    
    // UI settings
    showStatusToasts: boolean;
    insertBelow: boolean; // true = insert below cursor, false = replace selection
    
    // Selection-based features
    enableContextMenu: boolean;
    enableQuickHotkeys: boolean;
}

export const DEFAULT_SETTINGS: AISettings = {
    provider: 'ollama',
    
    ollamaEndpoint: 'http://localhost:11434',
    ollamaModel: 'qwen2.5:3b',
    
    openaiApiKey: '',
    openaiModel: 'gpt-3.5-turbo',
    
    temperature: 0.7,
    maxTokens: 2000,
    topK: 40,
    topP: 0.9,
    repeatPenalty: 1.1,
    contextWindow: 4096,
    
    includeNoteTitle: true,
    includeTags: true,
    includeNotePrefix: true,
    notePrefixLength: 100,
    
    promptTemplates: {
        summarize: "Summarize the following content in 3 clear bullet points. Focus on key insights and main ideas:\n\n{content}",
        table: "Convert the following content into a well-structured markdown table with logical columns and appropriate headers:\n\n{content}",
        rewrite: "Rewrite the following content to be more clear, concise, and engaging while preserving the original meaning:\n\n{content}",
        ask: "Based on the note context and content provided, answer this question thoroughly and accurately:\n\nQuestion: {question}\nContext: {content}",
        todo: "Extract actionable items from the following content and format them as a markdown checklist (- [ ] format):\n\n{content}",
        insert: "Generate relevant content to insert based on this request. Be creative but contextually appropriate:\n\nRequest: {request}\nContext: {content}"
    },
    
    showStatusToasts: true,
    insertBelow: true,
    
    enableContextMenu: true,
    enableQuickHotkeys: true
};

export class AISettingTab extends PluginSettingTab {
    plugin: ObsidianAIPlugin;

    constructor(app: App, plugin: ObsidianAIPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        containerEl.createEl('h2', { text: 'Obsidian AI Settings' });

        // Provider Selection
        new Setting(containerEl)
            .setName('AI Provider')
            .setDesc('Choose between local Ollama or OpenAI API')
            .addDropdown(dropdown => dropdown
                .addOption('ollama', 'Ollama (Local)')
                .addOption('openai', 'OpenAI API')
                .setValue(this.plugin.settings.provider)
                .onChange(async (value) => {
                    this.plugin.settings.provider = value as 'ollama' | 'openai';
                    await this.plugin.saveSettings();
                    this.display(); // Refresh to show relevant settings
                }));

        // Ollama Settings
        if (this.plugin.settings.provider === 'ollama') {
            containerEl.createEl('h3', { text: 'Ollama Configuration' });

            new Setting(containerEl)
                .setName('Ollama Endpoint')
                .setDesc('URL of your Ollama server')
                .addText(text => text
                    .setPlaceholder('http://localhost:11434')
                    .setValue(this.plugin.settings.ollamaEndpoint)
                    .onChange(async (value) => {
                        this.plugin.settings.ollamaEndpoint = value;
                        await this.plugin.saveSettings();
                    }));

            new Setting(containerEl)
                .setName('Ollama Model')
                .setDesc('Model name to use (e.g., qwen2.5:3b, phi3, llama3)')
                .addText(text => text
                    .setPlaceholder('qwen2.5:3b')
                    .setValue(this.plugin.settings.ollamaModel)
                    .onChange(async (value) => {
                        this.plugin.settings.ollamaModel = value;
                        await this.plugin.saveSettings();
                    }));
        }

        // OpenAI Settings
        if (this.plugin.settings.provider === 'openai') {
            containerEl.createEl('h3', { text: 'OpenAI Configuration' });

            new Setting(containerEl)
                .setName('OpenAI API Key')
                .setDesc('Your OpenAI API key')
                .addText(text => text
                    .setPlaceholder('sk-...')
                    .setValue(this.plugin.settings.openaiApiKey)
                    .onChange(async (value) => {
                        this.plugin.settings.openaiApiKey = value;
                        await this.plugin.saveSettings();
                    }));

            new Setting(containerEl)
                .setName('OpenAI Model')
                .setDesc('OpenAI model to use')
                .addText(text => text
                    .setPlaceholder('gpt-3.5-turbo')
                    .setValue(this.plugin.settings.openaiModel)
                    .onChange(async (value) => {
                        this.plugin.settings.openaiModel = value;
                        await this.plugin.saveSettings();
                    }));
        }

        // Context Settings
        containerEl.createEl('h3', { text: 'Context Settings' });

        new Setting(containerEl)
            .setName('Include Note Title')
            .setDesc('Include the note title in AI prompts for better context')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.includeNoteTitle)
                .onChange(async (value) => {
                    this.plugin.settings.includeNoteTitle = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Include Tags')
            .setDesc('Include note tags in AI prompts')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.includeTags)
                .onChange(async (value) => {
                    this.plugin.settings.includeTags = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Include Note Prefix')
            .setDesc('Include the beginning of the note for additional context')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.includeNotePrefix)
                .onChange(async (value) => {
                    this.plugin.settings.includeNotePrefix = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Note Prefix Length')
            .setDesc('Number of characters from the beginning of the note to include')
            .addSlider(slider => slider
                .setLimits(50, 500, 50)
                .setValue(this.plugin.settings.notePrefixLength)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.notePrefixLength = value;
                    await this.plugin.saveSettings();
                }));

        // LLM Parameters
        containerEl.createEl('h3', { text: 'AI Model Parameters' });
        containerEl.createEl('p', { 
            text: 'Fine-tune AI behavior. Higher temperature = more creative, lower = more focused.',
            cls: 'setting-item-description'
        });

        new Setting(containerEl)
            .setName('Temperature')
            .setDesc('Controls randomness (0.1 = focused, 1.0 = creative)')
            .addSlider(slider => slider
                .setLimits(0.1, 2.0, 0.1)
                .setValue(this.plugin.settings.temperature)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.temperature = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Max Tokens')
            .setDesc('Maximum length of AI response (100-8000 tokens)')
            .addSlider(slider => slider
                .setLimits(100, 8000, 100)
                .setValue(this.plugin.settings.maxTokens)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.maxTokens = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Top K')
            .setDesc('Limits vocabulary to top K tokens (1-100, 0 = disabled)')
            .addSlider(slider => slider
                .setLimits(0, 100, 5)
                .setValue(this.plugin.settings.topK)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.topK = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Top P')
            .setDesc('Nucleus sampling threshold (0.1-1.0)')
            .addSlider(slider => slider
                .setLimits(0.1, 1.0, 0.05)
                .setValue(this.plugin.settings.topP)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.topP = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Repeat Penalty')
            .setDesc('Reduces repetition (1.0 = no penalty, 1.2 = strong penalty)')
            .addSlider(slider => slider
                .setLimits(1.0, 2.0, 0.05)
                .setValue(this.plugin.settings.repeatPenalty)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.repeatPenalty = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Context Window')
            .setDesc('Maximum context length sent to AI (1000-16000 characters)')
            .addSlider(slider => slider
                .setLimits(1000, 16000, 500)
                .setValue(this.plugin.settings.contextWindow)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.contextWindow = value;
                    await this.plugin.saveSettings();
                }));

        // Parameter presets
        containerEl.createEl('h4', { text: 'Parameter Presets' });
        const presetContainer = containerEl.createDiv({ cls: 'setting-item' });
        presetContainer.style.display = 'flex';
        presetContainer.style.gap = '8px';
        presetContainer.style.flexWrap = 'wrap';

        const createPresetButton = (name: string, params: Partial<AISettings>, description: string) => {
            const button = presetContainer.createEl('button', { 
                text: name,
                cls: 'mod-cta'
            });
            button.style.minWidth = '80px';
            button.title = description;
            button.onclick = async () => {
                Object.assign(this.plugin.settings, params);
                await this.plugin.saveSettings();
                this.display(); // Refresh UI
            };
        };

        createPresetButton('Creative', {
            temperature: 0.9,
            topP: 0.95,
            topK: 50,
            repeatPenalty: 1.0
        }, 'High creativity, more varied outputs');

        createPresetButton('Balanced', {
            temperature: 0.7,
            topP: 0.9,
            topK: 40,
            repeatPenalty: 1.1
        }, 'Good balance of creativity and focus');

        createPresetButton('Focused', {
            temperature: 0.3,
            topP: 0.8,
            topK: 20,
            repeatPenalty: 1.2
        }, 'More deterministic, less creative');

        createPresetButton('Precise', {
            temperature: 0.1,
            topP: 0.7,
            topK: 10,
            repeatPenalty: 1.3
        }, 'Very focused, minimal creativity');

        // UI Settings
        containerEl.createEl('h3', { text: 'Interface Settings' });

        new Setting(containerEl)
            .setName('Show Status Messages')
            .setDesc('Show toast notifications when AI operations complete')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showStatusToasts)
                .onChange(async (value) => {
                    this.plugin.settings.showStatusToasts = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Insert Below Cursor')
            .setDesc('When enabled, AI output is inserted below cursor. When disabled, selected text is replaced.')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.insertBelow)
                .onChange(async (value) => {
                    this.plugin.settings.insertBelow = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Enable Right-Click Menu')
            .setDesc('Show AI commands in the context menu when text is selected')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableContextMenu)
                .onChange(async (value) => {
                    this.plugin.settings.enableContextMenu = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Enable Quick Hotkeys')
            .setDesc('Enable selection-based hotkeys (Cmd/Ctrl+Shift+S for summarize, etc.)')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableQuickHotkeys)
                .onChange(async (value) => {
                    this.plugin.settings.enableQuickHotkeys = value;
                    await this.plugin.saveSettings();
                }));

        // Hotkey info
        if (this.plugin.settings.enableQuickHotkeys) {
            const hotkeyInfo = containerEl.createDiv();
            hotkeyInfo.style.fontSize = '0.9em';
            hotkeyInfo.style.color = 'var(--text-muted)';
            hotkeyInfo.style.marginTop = '8px';
            hotkeyInfo.innerHTML = `
                <strong>Quick Hotkeys (when text is selected):</strong><br>
                • Cmd/Ctrl+Shift+S: Summarize<br>
                • Cmd/Ctrl+Shift+R: Rewrite<br>
                • Cmd/Ctrl+Shift+T: Convert to Table<br>
                • Cmd/Ctrl+Shift+A: Ask Question<br>
                • Cmd/Ctrl+Shift+U: Extract Todos
            `;
        }

        // Prompt Templates
        containerEl.createEl('h3', { text: 'Prompt Templates' });
        containerEl.createEl('p', { 
            text: 'Customize the prompts used for each command. Use {content} for selected text and {question}/{request} for user input.',
            cls: 'setting-item-description'
        });

        // Create expandable sections for each prompt template
        const promptKeys = Object.keys(this.plugin.settings.promptTemplates) as Array<keyof typeof this.plugin.settings.promptTemplates>;
        
        for (const key of promptKeys) {
            const setting = new Setting(containerEl)
                .setName(`/${key} Prompt`)
                .setDesc(`Customize the prompt template for the /${key} command`)
                .addTextArea(text => text
                    .setPlaceholder(DEFAULT_SETTINGS.promptTemplates[key])
                    .setValue(this.plugin.settings.promptTemplates[key])
                    .onChange(async (value) => {
                        this.plugin.settings.promptTemplates[key] = value;
                        await this.plugin.saveSettings();
                    }));
            
            // Make text area larger
            setting.controlEl.querySelector('textarea')?.setAttribute('rows', '4');
        }

        // Reset to defaults
        new Setting(containerEl)
            .setName('Reset to Defaults')
            .setDesc('Reset all prompt templates to their default values')
            .addButton(button => button
                .setButtonText('Reset Prompts')
                .setCta()
                .onClick(async () => {
                    this.plugin.settings.promptTemplates = { ...DEFAULT_SETTINGS.promptTemplates };
                    await this.plugin.saveSettings();
                    this.display();
                }));
    }
}
