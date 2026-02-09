'use client';

import { useState, useEffect, useCallback } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { StickyNote, Download, Trash2, FileText, FileSpreadsheet } from 'lucide-react';
import { saveNotes, loadNotes, getAllNotes, exportNotesAsTxt, exportNotesAsCsv } from '@/utils/storage';

interface NotesPanelProps {
    sessionKey: string;
}

export default function NotesPanel({ sessionKey }: NotesPanelProps) {
    const [notes, setNotes] = useState('');
    const [showExport, setShowExport] = useState(false);

    // Load notes for this session
    useEffect(() => {
        if (sessionKey) {
            const savedNotes = loadNotes(sessionKey);
            setNotes(savedNotes);
        }
    }, [sessionKey]);

    // Auto-save notes with debounce
    const handleNotesChange = useCallback((value: string) => {
        setNotes(value);
        if (sessionKey) {
            saveNotes(sessionKey, value);
        }
    }, [sessionKey]);

    const handleClear = () => {
        setNotes('');
        if (sessionKey) {
            saveNotes(sessionKey, '');
        }
    };

    const handleExportTxt = () => {
        const allNotes = getAllNotes();
        exportNotesAsTxt(allNotes);
        setShowExport(false);
    };

    const handleExportCsv = () => {
        const allNotes = getAllNotes();
        exportNotesAsCsv(allNotes);
        setShowExport(false);
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <StickyNote className="w-5 h-5 text-[var(--color-warning)]" />
                    <h2 className="text-lg font-semibold">Call Notes</h2>
                </div>
                <div className="flex items-center gap-2 relative">
                    <button
                        onClick={handleClear}
                        className="interactive p-2 rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)]"
                        title="Clear notes"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setShowExport(!showExport)}
                            className="interactive p-2 rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)]"
                            title="Export notes"
                        >
                            <Download className="w-4 h-4" />
                        </button>

                        {/* Export Dropdown */}
                        {showExport && (
                            <div className="absolute right-0 top-full mt-2 w-40 py-2 bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg shadow-xl z-10">
                                <button
                                    onClick={handleExportTxt}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-[var(--color-bg-hover)] transition-colors"
                                >
                                    <FileText className="w-4 h-4" />
                                    Export as TXT
                                </button>
                                <button
                                    onClick={handleExportCsv}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-[var(--color-bg-hover)] transition-colors"
                                >
                                    <FileSpreadsheet className="w-4 h-4" />
                                    Export as CSV
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Session Indicator */}
            {sessionKey && (
                <div className="text-xs text-[var(--color-text-muted)] mb-2 truncate">
                    Session: {sessionKey}
                </div>
            )}

            {/* Notes Textarea */}
            <TextareaAutosize
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Take notes during your call...

• Key points discussed
• Objections raised
• Next steps
• Follow-up actions"
                minRows={10}
                className="flex-1 w-full p-4 text-sm leading-relaxed bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-xl resize-none focus:outline-none focus:border-[var(--color-accent)] placeholder:text-[var(--color-text-muted)] transition-colors"
            />

            {/* Auto-save indicator */}
            <div className="mt-2 text-xs text-[var(--color-text-muted)] text-right">
                Auto-saved to browser
            </div>
        </div>
    );
}
