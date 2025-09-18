import { 
    App, 
    Plugin, 
    PluginSettingTab, 
    Setting, 
    Notice, 
    Editor, 
    MarkdownView,
    TFile,
    Modal,
    Component
} from 'obsidian';

import { AIService, ContextInfo } from './ai-service';
import { AISettings, DEFAULT_SETTINGS, AISettingTab } from './settings';

export default class ObsidianAIPlugin extends Plugin {
    settings: AISettings;
    aiService: AIService;

    async onload() {
        console.log('Loading Obsidian AI Plugin');

        // Load settings
        await this.loadSettings();

        // Initialize AI service
        this.aiService = new AIService(this.settings);

        // Add settings tab
        this.addSettingTab(new AISettingTab(this.app, this));

        // Register commands
        this.registerCommands();

        // Register context menu (right-click) integration
        if (this.settings.enableContextMenu) {
            this.registerContextMenu();
        }

        // Register selection-based triggers
        if (this.settings.enableQuickHotkeys) {
            this.registerSelectionTriggers();
        }

        console.log('Obsidian AI Plugin loaded successfully');
    }

    onunload() {
        console.log('Unloading Obsidian AI Plugin');
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
        // Update AI service with new settings
        if (this.aiService) {
            this.aiService.updateSettings(this.settings);
        }
    }

    /**
     * Register context menu (right-click) integration
     */
    private registerContextMenu() {
        // Add context menu items when text is selected
        this.registerEvent(this.app.workspace.on('editor-menu', (menu, editor, info) => {
            const selection = editor.getSelection();
            if (selection.trim() && info instanceof MarkdownView) {
                menu.addSeparator();
                
                menu.addItem((item) => {
                    item.setTitle('🤖 AI Summarize')
                        .setIcon('list')
                        .onClick(() => this.handleAICommand(editor, info, 'summarize'));
                });

                menu.addItem((item) => {
                    item.setTitle('📊 AI Convert to Table')
                        .setIcon('table')
                        .onClick(() => this.handleAICommand(editor, info, 'table'));
                });

                menu.addItem((item) => {
                    item.setTitle('✍️ AI Rewrite')
                        .setIcon('edit')
                        .onClick(() => this.handleAICommand(editor, info, 'rewrite'));
                });

                menu.addItem((item) => {
                    item.setTitle('❓ AI Ask Question')
                        .setIcon('help-circle')
                        .onClick(() => this.handleAskCommand(editor, info));
                });

                menu.addItem((item) => {
                    item.setTitle('☑️ AI Extract Todos')
                        .setIcon('check-square')
                        .onClick(() => this.handleAICommand(editor, info, 'todo'));
                });
            }
        }));
    }

    /**
     * Register selection-based triggers with keyboard shortcuts
     */
    private registerSelectionTriggers() {
        // Add hotkeys that work when text is selected
        this.addCommand({
            id: 'ai-quick-summarize',
            name: 'Quick AI Summarize (selection only)',
            hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 's' }],
            editorCheckCallback: (checking: boolean, editor: Editor, view: MarkdownView) => {
                const hasSelection = editor.getSelection().trim().length > 0;
                if (checking) return hasSelection;
                
                if (hasSelection) {
                    this.handleAICommand(editor, view, 'summarize');
                }
                return hasSelection;
            }
        });

        this.addCommand({
            id: 'ai-quick-rewrite',
            name: 'Quick AI Rewrite (selection only)',
            hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 'r' }],
            editorCheckCallback: (checking: boolean, editor: Editor, view: MarkdownView) => {
                const hasSelection = editor.getSelection().trim().length > 0;
                if (checking) return hasSelection;
                
                if (hasSelection) {
                    this.handleAICommand(editor, view, 'rewrite');
                }
                return hasSelection;
            }
        });

        this.addCommand({
            id: 'ai-quick-table',
            name: 'Quick AI Table (selection only)',
            hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 't' }],
            editorCheckCallback: (checking: boolean, editor: Editor, view: MarkdownView) => {
                const hasSelection = editor.getSelection().trim().length > 0;
                if (checking) return hasSelection;
                
                if (hasSelection) {
                    this.handleAICommand(editor, view, 'table');
                }
                return hasSelection;
            }
        });

        this.addCommand({
            id: 'ai-quick-ask',
            name: 'Quick AI Ask (selection only)',
            hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 'a' }],
            editorCheckCallback: (checking: boolean, editor: Editor, view: MarkdownView) => {
                const hasSelection = editor.getSelection().trim().length > 0;
                if (checking) return hasSelection;
                
                if (hasSelection) {
                    this.handleAskCommand(editor, view);
                }
                return hasSelection;
            }
        });

        this.addCommand({
            id: 'ai-quick-todo',
            name: 'Quick AI Todo (selection only)',
            hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 'u' }],
            editorCheckCallback: (checking: boolean, editor: Editor, view: MarkdownView) => {
                const hasSelection = editor.getSelection().trim().length > 0;
                if (checking) return hasSelection;
                
                if (hasSelection) {
                    this.handleAICommand(editor, view, 'todo');
                }
                return hasSelection;
            }
        });
    }
    private registerCommands() {
        // Summarize command
        this.addCommand({
            id: 'ai-summarize',
            name: 'Summarize selected text',
            editorCallback: (editor: Editor, view: MarkdownView) => {
                this.handleAICommand(editor, view, 'summarize');
            }
        });

        // Table command
        this.addCommand({
            id: 'ai-table',
            name: 'Convert to table',
            editorCallback: (editor: Editor, view: MarkdownView) => {
                this.handleAICommand(editor, view, 'table');
            }
        });

        // Rewrite command
        this.addCommand({
            id: 'ai-rewrite',
            name: 'Rewrite text',
            editorCallback: (editor: Editor, view: MarkdownView) => {
                this.handleAICommand(editor, view, 'rewrite');
            }
        });

        // Ask command (with user input)
        this.addCommand({
            id: 'ai-ask',
            name: 'Ask AI about selection',
            editorCallback: (editor: Editor, view: MarkdownView) => {
                this.handleAskCommand(editor, view);
            }
        });

        // Todo command
        this.addCommand({
            id: 'ai-todo',
            name: 'Extract todos from text',
            editorCallback: (editor: Editor, view: MarkdownView) => {
                this.handleAICommand(editor, view, 'todo');
            }
        });

        // Insert command (with user input)
        this.addCommand({
            id: 'ai-insert',
            name: 'Insert AI-generated content',
            editorCallback: (editor: Editor, view: MarkdownView) => {
                this.handleInsertCommand(editor, view);
            }
        });

        // Test connection command
        this.addCommand({
            id: 'ai-test-connection',
            name: 'Test AI connection',
            callback: () => {
                this.testAIConnection();
            }
        });
    }

    /**
     * Handle standard AI commands (summarize, table, rewrite, todo)
     */
    private async handleAICommand(
        editor: Editor, 
        view: MarkdownView, 
        commandType: keyof AISettings['promptTemplates']
    ) {
        // Get selected text or current paragraph
        const selection = this.getRelevantText(editor);
        
        if (!selection.text.trim()) {
            new Notice('Please select some text or place cursor in a paragraph');
            return;
        }

        // Show loading notice
        const loadingNotice = new Notice(`🤖 Processing with AI (${commandType})...`, 0);

        try {
            // Get context information
            const context = this.getContextInfo(view, selection.text);
            
            // Get the prompt template
            const template = this.settings.promptTemplates[commandType];
            
            // Generate AI response
            const response = await this.aiService.generateResponse(template, selection.text, context);
            
            if (response.success) {
                // Insert or replace text
                this.insertAIResponse(editor, selection, response.content);
                
                if (this.settings.showStatusToasts) {
                    new Notice(`✅ AI ${commandType} completed`);
                }
            } else {
                new Notice(`❌ AI Error: ${response.error}`);
            }
        } catch (error) {
            console.error('AI Command Error:', error);
            new Notice(`❌ AI Command failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            loadingNotice.hide();
        }
    }

    /**
     * Handle ask command with user input
     */
    private async handleAskCommand(editor: Editor, view: MarkdownView) {
        const selection = this.getRelevantText(editor);
        
        // Create input modal
        new AIInputModal(this.app, 'Ask AI', 'What would you like to know?', async (question: string) => {
            if (!question.trim()) {
                new Notice('Please enter a question');
                return;
            }

            const loadingNotice = new Notice('🤖 AI is thinking...', 0);

            try {
                const context = this.getContextInfo(view, selection.text);
                const template = this.settings.promptTemplates.ask;
                
                const response = await this.aiService.generateResponse(template, question, context);
                
                if (response.success) {
                    this.insertAIResponse(editor, selection, `**Q: ${question}**\n\n${response.content}`);
                    
                    if (this.settings.showStatusToasts) {
                        new Notice('✅ AI question answered');
                    }
                } else {
                    new Notice(`❌ AI Error: ${response.error}`);
                }
            } catch (error) {
                console.error('Ask Command Error:', error);
                new Notice(`❌ Ask command failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            } finally {
                loadingNotice.hide();
            }
        }).open();
    }

    /**
     * Handle insert command with user input
     */
    private async handleInsertCommand(editor: Editor, view: MarkdownView) {
        const selection = this.getRelevantText(editor);
        
        new AIInputModal(this.app, 'Insert Content', 'What would you like to insert? (e.g., "table of programming languages", "list of project ideas")', async (request: string) => {
            if (!request.trim()) {
                new Notice('Please enter a request');
                return;
            }

            const loadingNotice = new Notice('🤖 Generating content...', 0);

            try {
                const context = this.getContextInfo(view, selection.text);
                const template = this.settings.promptTemplates.insert;
                
                const response = await this.aiService.generateResponse(template, request, context);
                
                if (response.success) {
                    this.insertAIResponse(editor, selection, response.content);
                    
                    if (this.settings.showStatusToasts) {
                        new Notice('✅ Content inserted');
                    }
                } else {
                    new Notice(`❌ AI Error: ${response.error}`);
                }
            } catch (error) {
                console.error('Insert Command Error:', error);
                new Notice(`❌ Insert command failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            } finally {
                loadingNotice.hide();
            }
        }).open();
    }

    /**
     * Get relevant text (selection or current paragraph)
     */
    private getRelevantText(editor: Editor): { text: string; hasSelection: boolean; start: number; end: number } {
        const selection = editor.getSelection();
        
        if (selection.trim()) {
            const cursor = editor.getCursor();
            return {
                text: selection,
                hasSelection: true,
                start: editor.posToOffset(editor.getCursor('from')),
                end: editor.posToOffset(editor.getCursor('to'))
            };
        }
        
        // Get current paragraph/line
        const cursor = editor.getCursor();
        const line = editor.getLine(cursor.line);
        const lineStart = editor.posToOffset({ line: cursor.line, ch: 0 });
        const lineEnd = editor.posToOffset({ line: cursor.line, ch: line.length });
        
        return {
            text: line,
            hasSelection: false,
            start: lineStart,
            end: lineEnd
        };
    }

    /**
     * Get context information for AI prompts
     */
    private getContextInfo(view: MarkdownView, selectedText?: string): ContextInfo {
        const context: ContextInfo = {};
        
        if (this.settings.includeNoteTitle && view.file) {
            context.noteTitle = view.file.basename;
        }
        
        if (this.settings.includeTags) {
            const cache = this.app.metadataCache.getFileCache(view.file);
            if (cache && cache.tags) {
                context.tags = cache.tags.map(tag => tag.tag.replace('#', ''));
            }
        }
        
        if (this.settings.includeNotePrefix) {
            const content = view.editor.getValue();
            context.notePrefix = content.substring(0, this.settings.notePrefixLength);
        }
        
        if (selectedText) {
            context.selectedText = selectedText;
        }
        
        return context;
    }

    /**
     * Insert AI response into editor
     */
    private insertAIResponse(
        editor: Editor, 
        selection: { text: string; hasSelection: boolean; start: number; end: number }, 
        aiResponse: string
    ) {
        const cleanResponse = aiResponse.trim();
        
        if (this.settings.insertBelow || !selection.hasSelection) {
            // Insert below cursor
            const cursor = editor.getCursor();
            const newPos = { line: cursor.line + 1, ch: 0 };
            editor.replaceRange(`\n${cleanResponse}\n`, newPos);
            
            // Move cursor to end of inserted text
            const lines = cleanResponse.split('\n');
            const finalPos = { 
                line: newPos.line + lines.length, 
                ch: lines[lines.length - 1].length 
            };
            editor.setCursor(finalPos);
        } else {
            // Replace selection
            const startPos = editor.offsetToPos(selection.start);
            const endPos = editor.offsetToPos(selection.end);
            editor.replaceRange(cleanResponse, startPos, endPos);
            
            // Set cursor to end of replacement
            const lines = cleanResponse.split('\n');
            const finalPos = { 
                line: startPos.line + lines.length - 1,
                ch: lines.length === 1 ? startPos.ch + cleanResponse.length : lines[lines.length - 1].length
            };
            editor.setCursor(finalPos);
        }
    }

    /**
     * Test AI connection
     */
    private async testAIConnection() {
        const loadingNotice = new Notice('🔄 Testing AI connection...', 0);
        
        try {
            const result = await this.aiService.testConnection();
            new Notice(result.message, result.success ? 3000 : 5000);
        } catch (error) {
            new Notice(`❌ Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 5000);
        } finally {
            loadingNotice.hide();
        }
    }
}

/**
 * Modal for user input
 */
class AIInputModal extends Modal {
    private title: string;
    private placeholder: string;
    private onSubmit: (input: string) => void;

    constructor(app: App, title: string, placeholder: string, onSubmit: (input: string) => void) {
        super(app);
        this.title = title;
        this.placeholder = placeholder;
        this.onSubmit = onSubmit;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.empty();

        contentEl.createEl('h2', { text: this.title });

        const inputEl = contentEl.createEl('textarea', {
            attr: { 
                placeholder: this.placeholder,
                rows: '4'
            }
        });
        
        inputEl.style.width = '100%';
        inputEl.style.minHeight = '100px';
        inputEl.style.resize = 'vertical';

        const buttonContainer = contentEl.createDiv({ cls: 'modal-button-container' });
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'flex-end';
        buttonContainer.style.gap = '8px';
        buttonContainer.style.marginTop = '16px';

        const cancelBtn = buttonContainer.createEl('button', { text: 'Cancel' });
        const submitBtn = buttonContainer.createEl('button', { text: 'Submit', cls: 'mod-cta' });

        // Event handlers
        cancelBtn.onclick = () => this.close();
        
        submitBtn.onclick = () => {
            const input = inputEl.value.trim();
            if (input) {
                this.onSubmit(input);
                this.close();
            }
        };

        inputEl.onkeydown = (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                submitBtn.click();
            }
        };

        // Focus on input
        inputEl.focus();
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}
