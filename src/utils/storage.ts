const STORAGE_KEYS = {
    SCRIPT: 'prompter_script',
    LEAD: 'prompter_lead',
    NOTES: 'prompter_notes',
    NOTES_HISTORY: 'prompter_notes_history',
} as const;

/**
 * Safely get an item from localStorage
 */
function getItem<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
    } catch {
        return fallback;
    }
}

/**
 * Safely set an item in localStorage
 */
function setItem<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('Failed to save to localStorage:', error);
    }
}

// Script Storage
export function saveScript(script: string): void {
    setItem(STORAGE_KEYS.SCRIPT, script);
}

export function loadScript(): string {
    return getItem(STORAGE_KEYS.SCRIPT, '');
}

// Lead Storage
export function saveLead(lead: Record<string, string>): void {
    setItem(STORAGE_KEYS.LEAD, lead);
}

export function loadLead(): Record<string, string> {
    return getItem(STORAGE_KEYS.LEAD, {});
}

// Notes Storage
export function saveNotes(sessionKey: string, notes: string): void {
    const allNotes = getItem<Record<string, string>>(STORAGE_KEYS.NOTES_HISTORY, {});
    allNotes[sessionKey] = notes;
    setItem(STORAGE_KEYS.NOTES_HISTORY, allNotes);
    setItem(STORAGE_KEYS.NOTES, { key: sessionKey, content: notes });
}

export function loadNotes(sessionKey: string): string {
    const allNotes = getItem<Record<string, string>>(STORAGE_KEYS.NOTES_HISTORY, {});
    return allNotes[sessionKey] || '';
}

export function loadCurrentNotes(): { key: string; content: string } {
    return getItem(STORAGE_KEYS.NOTES, { key: '', content: '' });
}

export function getAllNotes(): Record<string, string> {
    return getItem(STORAGE_KEYS.NOTES_HISTORY, {});
}

// Export functions
export function exportNotesAsTxt(notes: Record<string, string>): void {
    const content = Object.entries(notes)
        .map(([key, value]) => `=== ${key} ===\n${value}\n`)
        .join('\n');

    downloadFile(content, 'call-notes.txt', 'text/plain');
}

export function exportNotesAsCsv(notes: Record<string, string>): void {
    const csvContent = [
        'Session,Notes',
        ...Object.entries(notes).map(([key, value]) =>
            `"${key.replace(/"/g, '""')}","${value.replace(/"/g, '""').replace(/\n/g, ' ')}"`
        )
    ].join('\n');

    downloadFile(csvContent, 'call-notes.csv', 'text/csv');
}

function downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Clear all data
export function clearAllData(): void {
    if (typeof window === 'undefined') return;
    Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
    });
}
