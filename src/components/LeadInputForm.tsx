'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { User, ClipboardPaste, Trash2, Globe, Sparkles, Clock } from 'lucide-react';
import { saveLead, loadLead } from '@/utils/storage';
import { COMMON_TIMEZONES, SYSTEM_VARIABLE_NAMES, getSystemVariables } from '@/utils/timezone';

interface LeadInputFormProps {
    /** Callback when lead data changes */
    onLeadChange?: (lead: Record<string, string>) => void;
    /** Callback when timezone changes */
    onTimezoneChange?: (timezone: string) => void;
    /** Placeholders detected from the script template */
    detectedPlaceholders?: string[];
    /** Initial timezone */
    initialTimezone?: string;
}

export default function LeadInputForm({
    onLeadChange,
    onTimezoneChange,
    detectedPlaceholders = [],
    initialTimezone = 'America/New_York'
}: LeadInputFormProps) {
    const [lead, setLead] = useState<Record<string, string>>({});
    const [timezone, setTimezone] = useState(initialTimezone);

    // Filter out system variables - only show user-fillable fields
    const userFields = useMemo(() => {
        return detectedPlaceholders.filter(
            p => !SYSTEM_VARIABLE_NAMES.includes(p as typeof SYSTEM_VARIABLE_NAMES[number])
        );
    }, [detectedPlaceholders]);

    // Check if template uses any system variables
    const usesSystemVars = useMemo(() => {
        return detectedPlaceholders.some(
            p => SYSTEM_VARIABLE_NAMES.includes(p as typeof SYSTEM_VARIABLE_NAMES[number])
        );
    }, [detectedPlaceholders]);

    // Get current system variable values for preview
    const systemVarPreview = useMemo(() => {
        return getSystemVariables(timezone);
    }, [timezone]);

    // Load saved lead on mount
    useEffect(() => {
        const savedLead = loadLead();
        if (Object.keys(savedLead).length > 0) {
            setLead(savedLead);
        }
    }, []);

    // Save and notify on lead changes
    useEffect(() => {
        saveLead(lead);
        onLeadChange?.(lead);
    }, [lead, onLeadChange]);

    // Notify on timezone changes
    useEffect(() => {
        onTimezoneChange?.(timezone);
    }, [timezone, onTimezoneChange]);

    const handleFieldChange = useCallback((key: string, value: string) => {
        setLead(prev => ({ ...prev, [key]: value }));
    }, []);

    const handlePasteJSON = async () => {
        try {
            const text = await navigator.clipboard.readText();
            const parsed = JSON.parse(text);
            if (typeof parsed === 'object' && parsed !== null) {
                setLead(parsed);
            }
        } catch {
            // Invalid JSON, ignore
        }
    };

    const handleClear = () => {
        setLead({});
    };

    const formatFieldLabel = (key: string): string => {
        return key
            .replace(/_/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase());
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-[var(--color-success)]" />
                    <h2 className="text-lg font-semibold">Lead Details</h2>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handlePasteJSON}
                        className="interactive flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)]"
                        title="Paste JSON"
                    >
                        <ClipboardPaste className="w-4 h-4" />
                        Paste JSON
                    </button>
                    <button
                        onClick={handleClear}
                        className="interactive flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)]"
                    >
                        <Trash2 className="w-4 h-4" />
                        Clear
                    </button>
                </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-3 flex-1 overflow-y-auto">
                {/* Timezone Selector - Show if template uses time variables */}
                {usesSystemVars && (
                    <div className="p-3 rounded-lg bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 mb-4">
                        <label className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-accent)] mb-2">
                            <Globe className="w-4 h-4" />
                            Customer&apos;s Timezone
                        </label>
                        <select
                            value={timezone}
                            onChange={(e) => setTimezone(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg focus:outline-none focus:border-[var(--color-accent)]"
                        >
                            {COMMON_TIMEZONES.map(tz => (
                                <option key={tz.value} value={tz.value}>
                                    {tz.label} ({tz.offset})
                                </option>
                            ))}
                        </select>

                        {/* System Variables Preview */}
                        <div className="mt-3 pt-3 border-t border-[var(--color-border)]/50">
                            <p className="text-xs text-[var(--color-text-secondary)] mb-2 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Auto-computed values:
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                {detectedPlaceholders
                                    .filter(p => SYSTEM_VARIABLE_NAMES.includes(p as typeof SYSTEM_VARIABLE_NAMES[number]))
                                    .map(varName => (
                                        <div key={varName} className="flex justify-between bg-[var(--color-bg-base)]/50 px-2 py-1 rounded">
                                            <span className="text-[var(--color-text-muted)]">{`{{${varName}}}`}</span>
                                            <span className="text-[var(--color-text-primary)] font-medium">{systemVarPreview[varName]}</span>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Dynamic Fields from Template */}
                {userFields.length > 0 ? (
                    <>
                        {userFields.map((key) => (
                            <div key={key} className="space-y-1">
                                <label className="flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]">
                                    {formatFieldLabel(key)}
                                    <span className="text-[var(--color-text-muted)] text-xs font-mono">
                                        {`{{${key}}}`}
                                    </span>
                                </label>
                                <input
                                    type="text"
                                    value={lead[key] || ''}
                                    onChange={(e) => handleFieldChange(key, e.target.value)}
                                    placeholder={`Enter ${formatFieldLabel(key).toLowerCase()}...`}
                                    className="w-full px-3 py-2 text-sm bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg focus:outline-none focus:border-[var(--color-accent)] placeholder:text-[var(--color-text-muted)] transition-colors"
                                />
                            </div>
                        ))}
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center text-[var(--color-text-muted)]">
                        <Sparkles className="w-10 h-10 mb-3 opacity-30" />
                        <p className="text-sm">No placeholders detected</p>
                        <p className="text-xs mt-1">
                            Add {`{{variable}}`} placeholders to your script
                        </p>
                    </div>
                )}
            </div>

            {/* Field Count */}
            {userFields.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
                    {userFields.filter(f => lead[f]?.trim()).length} / {userFields.length} fields filled
                </div>
            )}
        </div>
    );
}
