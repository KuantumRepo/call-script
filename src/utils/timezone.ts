/**
 * Timezone utilities for customer-aware time display
 */

// Common timezones for sales calls
export const COMMON_TIMEZONES = [
    { value: 'America/New_York', label: 'Eastern Time (ET)', offset: 'UTC-5' },
    { value: 'America/Chicago', label: 'Central Time (CT)', offset: 'UTC-6' },
    { value: 'America/Denver', label: 'Mountain Time (MT)', offset: 'UTC-7' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)', offset: 'UTC-8' },
    { value: 'America/Anchorage', label: 'Alaska Time (AKT)', offset: 'UTC-9' },
    { value: 'Pacific/Honolulu', label: 'Hawaii Time (HT)', offset: 'UTC-10' },
    { value: 'Europe/London', label: 'London (GMT/BST)', offset: 'UTC+0' },
    { value: 'Europe/Paris', label: 'Central Europe (CET)', offset: 'UTC+1' },
    { value: 'Europe/Berlin', label: 'Berlin (CET)', offset: 'UTC+1' },
    { value: 'Asia/Dubai', label: 'Dubai (GST)', offset: 'UTC+4' },
    { value: 'Asia/Singapore', label: 'Singapore (SGT)', offset: 'UTC+8' },
    { value: 'Asia/Tokyo', label: 'Tokyo (JST)', offset: 'UTC+9' },
    { value: 'Australia/Sydney', label: 'Sydney (AEST)', offset: 'UTC+10' },
] as const;

export type TimezoneValue = typeof COMMON_TIMEZONES[number]['value'];

/**
 * Get current time formatted for a specific timezone
 */
export function getTimeInTimezone(timezone: string): string {
    try {
        return new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        }).format(new Date());
    } catch {
        return new Date().toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }
}

/**
 * Get current date formatted for a specific timezone
 */
export function getDateInTimezone(timezone: string): string {
    try {
        return new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        }).format(new Date());
    } catch {
        return new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    }
}

/**
 * Get day of week for a specific timezone
 */
export function getDayInTimezone(timezone: string): string {
    try {
        return new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            weekday: 'long',
        }).format(new Date());
    } catch {
        return new Date().toLocaleDateString('en-US', { weekday: 'long' });
    }
}

/**
 * Get hour of day (0-23) in specific timezone
 */
export function getHourInTimezone(timezone: string): number {
    try {
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            hour: 'numeric',
            hour12: false,
        });
        const parts = formatter.formatToParts(new Date());
        const hourPart = parts.find(p => p.type === 'hour');
        return parseInt(hourPart?.value || '12', 10);
    } catch {
        return new Date().getHours();
    }
}

/**
 * Get appropriate greeting based on time of day in customer's timezone
 */
export function getGreetingForTimezone(timezone: string): string {
    const hour = getHourInTimezone(timezone);

    if (hour >= 5 && hour < 12) {
        return 'Good morning';
    } else if (hour >= 12 && hour < 17) {
        return 'Good afternoon';
    } else if (hour >= 17 && hour < 21) {
        return 'Good evening';
    } else {
        return 'Hello'; // Late night / early morning - use neutral greeting
    }
}

/**
 * Get all system variables for a given timezone
 */
export function getSystemVariables(timezone: string): Record<string, string> {
    return {
        current_time: getTimeInTimezone(timezone),
        current_date: getDateInTimezone(timezone),
        current_day: getDayInTimezone(timezone),
        greeting: getGreetingForTimezone(timezone),
    };
}

/**
 * List of system variable names (auto-computed, not user-entered)
 */
export const SYSTEM_VARIABLE_NAMES = [
    'current_time',
    'current_date',
    'current_day',
    'greeting',
] as const;

export function isSystemVariable(name: string): boolean {
    return SYSTEM_VARIABLE_NAMES.includes(name as typeof SYSTEM_VARIABLE_NAMES[number]);
}
