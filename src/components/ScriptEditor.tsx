'use client';

import { useState, useEffect } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { FileText, Save, RotateCcw, Sparkles } from 'lucide-react';
import { saveScript, loadScript } from '@/utils/storage';
import { extractPlaceholders } from '@/utils/personalize';

// Sample script templates
const SAMPLE_TEMPLATES = {
    intro: 'Hi {{first_name}}, this is [Your Name] from [Your Company].\n\nI\'m reaching out because I noticed {{company}} has been {{trigger_event}}.\n\nMany companies like yours are finding that {{pain_point}}.\n\nDo you have 2 minutes to hear how we\'ve helped similar companies in {{industry}}?',

    timeAware: '{{greeting}} {{first_name}}, this is [Your Name] calling from [Your Company].\n\nI hope I\'m not catching you at a bad time - I know it\'s {{current_time}} there.\n\nI\'m reaching out because {{company}} came up in my research on {{industry}} leaders.\n\nDo you have a quick moment to chat about {{topic}}?',

    decisionMaker: 'Hi {{first_name}}, I\'m [Your Name] calling from [Your Company].\n\nI understand you\'re the {{job_title}} at {{company}}.\n\nWe\'ve been working with other {{industry}} companies to help them {{value_prop}}.\n\nI\'d love to share how we could do the same for {{company}}. Would you have 15 minutes this week?',

    followUp: 'Hi {{first_name}}, this is [Your Name] following up from our conversation last {{last_contact}}.\n\nYou mentioned {{previous_interest}} was a priority for {{company}}.\n\nI wanted to share some new developments that might be relevant to your {{industry}} goals.\n\nDo you have a few minutes to catch up?',

    referral: 'Hi {{first_name}}, I was speaking with {{referrer_name}} and they mentioned you might be the right person to talk to about {{topic}}.\n\n{{referrer_name}} thought {{company}} could benefit from {{value_prop}}.\n\nWould you be open to a quick call to discuss?',
};

interface ScriptEditorProps {
    onScriptChange?: (script: string) => void;
    initialScript?: string;
}

export default function ScriptEditor({ onScriptChange, initialScript }: ScriptEditorProps) {
    const [script, setScript] = useState('');
    const [placeholders, setPlaceholders] = useState<string[]>([]);
    const [saved, setSaved] = useState(false);

    // Load saved script on mount
    useEffect(() => {
        const savedScript = initialScript || loadScript();
        if (savedScript) {
            setScript(savedScript);
            setPlaceholders(extractPlaceholders(savedScript));
        }
    }, [initialScript]);

    // Update placeholders when script changes
    useEffect(() => {
        setPlaceholders(extractPlaceholders(script));
        onScriptChange?.(script);
    }, [script, onScriptChange]);

    const handleSave = () => {
        saveScript(script);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleLoadTemplate = (templateKey: keyof typeof SAMPLE_TEMPLATES) => {
        setScript(SAMPLE_TEMPLATES[templateKey]);
    };

    const handleReset = () => {
        setScript('');
        saveScript('');
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[var(--color-accent)]" />
                    <h2 className="text-lg font-semibold">Script Template</h2>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleReset}
                        className="interactive flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)]"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Clear
                    </button>
                    <button
                        onClick={handleSave}
                        className="interactive flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium"
                    >
                        <Save className="w-4 h-4" />
                        {saved ? 'Saved!' : 'Save'}
                    </button>
                </div>
            </div>

            {/* Template Buttons */}
            <div className="flex flex-wrap gap-2 mb-4">
                <span className="flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
                    <Sparkles className="w-4 h-4" />
                    Templates:
                </span>
                {Object.keys(SAMPLE_TEMPLATES).map((key) => (
                    <button
                        key={key}
                        onClick={() => handleLoadTemplate(key as keyof typeof SAMPLE_TEMPLATES)}
                        className="interactive px-3 py-1 text-xs rounded-full bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)] capitalize"
                    >
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                    </button>
                ))}
            </div>

            {/* Script Textarea */}
            <TextareaAutosize
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="Enter your script template here...

Use {{variable_name}} for placeholders, e.g.:
- {{first_name}}
- {{company}}
- {{industry}}"
                minRows={8}
                className="flex-1 w-full p-4 text-base leading-relaxed bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-xl resize-none focus:outline-none focus:border-[var(--color-accent)] placeholder:text-[var(--color-text-muted)] transition-colors"
            />

            {/* Detected Placeholders */}
            {placeholders.length > 0 && (
                <div className="mt-4 p-3 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)]">
                    <p className="text-sm text-[var(--color-text-secondary)] mb-2">
                        Detected variables ({placeholders.length}):
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {placeholders.map((p) => (
                            <span
                                key={p}
                                className="px-2 py-1 text-xs font-mono rounded bg-[var(--color-accent)]/20 text-[var(--color-accent)]"
                            >
                                {`{{${p}}}`}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
