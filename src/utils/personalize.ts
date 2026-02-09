import { getSystemVariables, isSystemVariable } from './timezone';

/**
 * Personalizes a script template by replacing placeholders with lead data.
 * Placeholders use the format: {{variable_name}}
 * System variables (current_time, greeting, etc.) are auto-computed.
 * 
 * @param template - The script template with placeholders
 * @param lead - Object containing lead data (key-value pairs)
 * @param timezone - Customer's timezone for system variables
 * @returns The personalized script with placeholders replaced
 */
export function personalizeScript(
    template: string,
    lead: Record<string, string>,
    timezone: string = 'America/New_York'
): string {
    // Merge lead data with system variables (system vars take precedence for their keys)
    const systemVars = getSystemVariables(timezone);
    const allVariables = { ...lead, ...systemVars };

    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
        return allVariables[key] || match;
    });
}

/**
 * Extracts all placeholder variable names from a template.
 * 
 * @param template - The script template to analyze
 * @returns Array of unique variable names found in the template
 */
export function extractPlaceholders(template: string): string[] {
    const matches = template.match(/\{\{(\w+)\}\}/g) || [];
    const variables = matches.map(match => match.slice(2, -2));
    return [...new Set(variables)];
}

/**
 * Extracts only user-fillable placeholders (excludes system variables)
 */
export function extractUserPlaceholders(template: string): string[] {
    return extractPlaceholders(template).filter(p => !isSystemVariable(p));
}

/**
 * Extracts only system placeholders used in the template
 */
export function extractSystemPlaceholders(template: string): string[] {
    return extractPlaceholders(template).filter(p => isSystemVariable(p));
}

/**
 * Checks which placeholders are missing from the lead data.
 * Only checks user-fillable placeholders, not system variables.
 * 
 * @param template - The script template
 * @param lead - The lead data object
 * @returns Array of placeholder names that are not in the lead data
 */
export function getMissingPlaceholders(
    template: string,
    lead: Record<string, string>
): string[] {
    const placeholders = extractUserPlaceholders(template);
    return placeholders.filter(p => !lead[p] || lead[p].trim() === '');
}

// Re-export for convenience
export { isSystemVariable } from './timezone';
