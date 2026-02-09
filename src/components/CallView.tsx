'use client';

import { useMemo } from 'react';
import { personalizeScript, getMissingPlaceholders } from '@/utils/personalize';
import { AlertTriangle, Mic } from 'lucide-react';

interface CallViewProps {
    script: string;
    lead: Record<string, string>;
    timezone?: string;
}

export default function CallView({ script, lead, timezone = 'America/New_York' }: CallViewProps) {
    const personalizedScript = useMemo(() => {
        return personalizeScript(script, lead, timezone);
    }, [script, lead, timezone]);

    const missingPlaceholders = useMemo(() => {
        return getMissingPlaceholders(script, lead);
    }, [script, lead]);

    // Parse the script to highlight remaining placeholders
    const renderContent = () => {
        if (!personalizedScript) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center text-[var(--color-text-muted)]">
                    <Mic className="w-20 h-20 mb-6 opacity-20" />
                    <p className="text-2xl font-light">No script loaded</p>
                    <p className="text-base mt-3 text-[var(--color-text-secondary)]">
                        Create a script template and add lead details to get started
                    </p>
                </div>
            );
        }

        // Split by placeholders and render with highlighting
        const parts = personalizedScript.split(/(\{\{\w+\}\})/g);

        return (
            <div className="prompter-text-lg">
                {parts.map((part, index) => {
                    if (/^\{\{\w+\}\}$/.test(part)) {
                        return (
                            <span key={index} className="placeholder-highlight">
                                {part}
                            </span>
                        );
                    }
                    // Preserve line breaks
                    return part.split('\n').map((line, lineIndex, arr) => (
                        <span key={`${index}-${lineIndex}`}>
                            {line}
                            {lineIndex < arr.length - 1 && <br />}
                        </span>
                    ));
                })}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full">
            {/* Warning Banner for Missing Variables - Compact */}
            {missingPlaceholders.length > 0 && (
                <div className="flex items-center gap-2 px-4 py-2 mb-4 rounded-lg bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30">
                    <AlertTriangle className="w-4 h-4 text-[var(--color-warning)] flex-shrink-0" />
                    <p className="text-sm text-[var(--color-warning)]">
                        Missing: {missingPlaceholders.map(p => `{{${p}}}`).join(', ')}
                    </p>
                </div>
            )}

            {/* Prompter Display - Centered reading area */}
            <div className="flex-1 overflow-y-auto hide-scrollbar">
                <div className="reading-container py-8">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}
