'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';

interface CallTimerProps {
    onTimeUpdate?: (seconds: number) => void;
}

export default function CallTimer({ onTimeUpdate }: CallTimerProps) {
    const [seconds, setSeconds] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const formatTime = useCallback((totalSeconds: number) => {
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }, []);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setSeconds(prev => {
                    const newValue = prev + 1;
                    onTimeUpdate?.(newValue);
                    return newValue;
                });
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, onTimeUpdate]);

    const handleToggle = () => {
        setIsRunning(prev => !prev);
    };

    const handleReset = () => {
        setIsRunning(false);
        setSeconds(0);
        onTimeUpdate?.(0);
    };

    return (
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)]">
            <Clock className="w-5 h-5 text-[var(--color-text-secondary)]" />

            <span className={`font-mono text-2xl font-semibold tabular-nums ${isRunning ? 'text-[var(--color-success)]' : 'text-[var(--color-text-primary)]'
                }`}>
                {formatTime(seconds)}
            </span>

            <div className="flex items-center gap-1 ml-2">
                <button
                    onClick={handleToggle}
                    className={`interactive p-2 rounded-lg transition-colors ${isRunning
                            ? 'bg-[var(--color-warning)]/20 text-[var(--color-warning)] hover:bg-[var(--color-warning)]/30'
                            : 'bg-[var(--color-success)]/20 text-[var(--color-success)] hover:bg-[var(--color-success)]/30'
                        }`}
                    title={isRunning ? 'Pause' : 'Start'}
                >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                    onClick={handleReset}
                    className="interactive p-2 rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-secondary)]"
                    title="Reset"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
