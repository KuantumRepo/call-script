'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  Phone, Settings, ArrowLeft, Sparkles, Clock,
  PanelRightClose, PanelRightOpen, Globe, Timer
} from 'lucide-react';
import ScriptEditor from '@/components/ScriptEditor';
import LeadInputForm from '@/components/LeadInputForm';
import CallView from '@/components/CallView';
import NotesPanel from '@/components/NotesPanel';
import CallTimer from '@/components/CallTimer';
import { extractPlaceholders } from '@/utils/personalize';
import { getTimeInTimezone } from '@/utils/timezone';

type View = 'setup' | 'call';

export default function Home() {
  const [view, setView] = useState<View>('setup');
  const [script, setScript] = useState('');
  const [lead, setLead] = useState<Record<string, string>>({});
  const [timezone, setTimezone] = useState('America/New_York');
  const [showNotes, setShowNotes] = useState(true);

  // Extract placeholders for dynamic form fields
  const detectedPlaceholders = useMemo(() => extractPlaceholders(script), [script]);

  // Customer's current time
  const customerTime = useMemo(() => getTimeInTimezone(timezone), [timezone]);

  // Generate session key from lead name or timestamp
  const sessionKey = useMemo(() => {
    if (lead.first_name && lead.company) {
      return `${lead.first_name}-${lead.company}`.toLowerCase().replace(/\s+/g, '-');
    }
    if (lead.first_name) {
      return lead.first_name.toLowerCase();
    }
    return `call-${new Date().toISOString().slice(0, 10)}`;
  }, [lead.first_name, lead.company]);

  const handleScriptChange = useCallback((newScript: string) => {
    setScript(newScript);
  }, []);

  const handleLeadChange = useCallback((newLead: Record<string, string>) => {
    setLead(newLead);
  }, []);

  const handleTimezoneChange = useCallback((newTimezone: string) => {
    setTimezone(newTimezone);
  }, []);

  const canStartCall = script.trim().length > 0;

  // Keyboard shortcut: N to toggle notes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view === 'call' && e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey) {
        const activeElement = document.activeElement;
        if (activeElement?.tagName !== 'INPUT' && activeElement?.tagName !== 'TEXTAREA') {
          setShowNotes(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-base)]">
      {/* Header - Compact for call view */}
      <header className={`sticky top-0 z-50 flex items-center justify-between px-6 bg-[var(--color-bg-base)]/95 backdrop-blur-md border-b border-[var(--color-border)] ${view === 'call' ? 'py-2' : 'py-4'}`}>
        <div className="flex items-center gap-3">
          {view === 'call' && (
            <button
              onClick={() => setView('setup')}
              className="interactive p-2 rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[#8b5cf6] ${view === 'call' ? 'w-8 h-8' : 'w-10 h-10'}`}>
              <Phone className={view === 'call' ? 'w-4 h-4 text-white' : 'w-5 h-5 text-white'} />
            </div>
            <div>
              <h1 className={view === 'call' ? 'text-base font-bold' : 'text-lg font-bold'}>
                {view === 'call' ? (lead.first_name || 'Unknown') : 'Cold Call Prompter'}
              </h1>
              {view === 'call' && lead.company && (
                <p className="text-xs text-[var(--color-text-secondary)]">{lead.company}</p>
              )}
              {view === 'setup' && (
                <p className="text-xs text-[var(--color-text-secondary)]">Setup your call</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Customer Time (Call View Only) */}
          {view === 'call' && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
              <Globe className="w-4 h-4 text-[var(--color-accent)]" />
              <span className="text-sm font-medium">{customerTime}</span>
            </div>
          )}

          {view === 'call' && <CallTimer />}

          {view === 'setup' ? (
            <button
              onClick={() => setView('call')}
              disabled={!canStartCall}
              className="interactive flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-[var(--color-success)] to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 shadow-lg shadow-emerald-900/30"
            >
              <Phone className="w-4 h-4" />
              Start Call
            </button>
          ) : (
            <>
              {/* Toggle Notes Button */}
              <button
                onClick={() => setShowNotes(!showNotes)}
                className={`interactive flex items-center gap-2 px-3 py-2 rounded-lg border ${showNotes
                    ? 'bg-[var(--color-accent)]/20 border-[var(--color-accent)]/40 text-[var(--color-accent)]'
                    : 'bg-[var(--color-bg-surface)] border-[var(--color-border)]'
                  }`}
                title="Toggle notes (N)"
              >
                {showNotes ? (
                  <PanelRightClose className="w-4 h-4" />
                ) : (
                  <PanelRightOpen className="w-4 h-4" />
                )}
                <span className="hidden sm:inline text-sm">Notes</span>
              </button>

              <button
                onClick={() => setView('setup')}
                className="interactive flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border)]"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline text-sm">Edit</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {view === 'setup' ? (
          /* Setup View - Script Editor + Lead Form */
          <div className="h-full overflow-y-auto p-6">
            <div className="max-w-7xl mx-auto">
              {/* Quick Tips */}
              <div className="flex items-start gap-3 p-4 mb-6 rounded-xl bg-gradient-to-r from-[var(--color-accent)]/10 to-[#8b5cf6]/10 border border-[var(--color-accent)]/20">
                <Sparkles className="w-5 h-5 text-[var(--color-accent)] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[var(--color-text-primary)]">
                    Quick Start Guide
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                    1. Choose a template or write your script with {`{{placeholders}}`} →
                    2. Fill in lead details →
                    3. Click &quot;Start Call&quot; to begin
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-2 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Use {`{{greeting}}`}, {`{{current_time}}`}, {`{{current_date}}`} for auto-computed values
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Script Editor Panel */}
                <div className="p-6 rounded-2xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)]">
                  <ScriptEditor
                    onScriptChange={handleScriptChange}
                    initialScript={script}
                  />
                </div>

                {/* Lead Input Panel */}
                <div className="p-6 rounded-2xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)]">
                  <LeadInputForm
                    onLeadChange={handleLeadChange}
                    onTimezoneChange={handleTimezoneChange}
                    detectedPlaceholders={detectedPlaceholders}
                    initialTimezone={timezone}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Call View - Full Height Immersive Layout */
          <div className="h-full flex">
            {/* Prompter Panel - Takes remaining space */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ${showNotes ? '' : 'max-w-none'}`}>
              <div className="flex-1 overflow-hidden bg-[var(--color-bg-base)]">
                <CallView script={script} lead={lead} timezone={timezone} />
              </div>
            </div>

            {/* Notes Panel - Collapsible */}
            <div
              className={`slide-panel border-l border-[var(--color-border)] bg-[var(--color-bg-elevated)] ${showNotes ? 'w-[380px] opacity-100' : 'w-0 opacity-0 overflow-hidden'
                }`}
            >
              <div className="h-full p-4 overflow-hidden">
                <NotesPanel sessionKey={sessionKey} />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer - Only on setup */}
      {view === 'setup' && (
        <footer className="px-6 py-3 border-t border-[var(--color-border)] text-center text-xs text-[var(--color-text-muted)]">
          All data stored locally in your browser • No data sent to any server
        </footer>
      )}
    </div>
  );
}
