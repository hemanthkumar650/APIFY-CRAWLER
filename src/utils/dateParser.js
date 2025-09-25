export class DateParser {
    /**
     * Parse date from text and convert to ISO format
     * Handles formats like "pred 2 dňami", "2 days ago", etc.
     */
    parseDate(dateText) {
        if (!dateText || typeof dateText !== 'string') {
            return null;
        }
        
        const text = dateText.toLowerCase().trim();
        
        // If empty, return null
        if (text === '') {
            return null;
        }
        
        // Handle relative dates
        const now = new Date();
        
        // Slovak relative dates
        if (text.includes('pred') && text.includes('dňami')) {
            const daysMatch = text.match(/pred\s+(\d+)\s+dňami/);
            if (daysMatch) {
                const days = parseInt(daysMatch[1]);
                const date = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
                return date.toISOString();
            }
        }
        
        if (text.includes('pred') && text.includes('dňom')) {
            const date = new Date(now.getTime() - (1 * 24 * 60 * 60 * 1000));
            return date.toISOString();
        }
        
        if (text.includes('včera')) {
            const date = new Date(now.getTime() - (1 * 24 * 60 * 60 * 1000));
            return date.toISOString();
        }
        
        if (text.includes('dnes')) {
            return now.toISOString();
        }
        
        // English relative dates
        if (text.includes('days ago')) {
            const daysMatch = text.match(/(\d+)\s+days?\s+ago/);
            if (daysMatch) {
                const days = parseInt(daysMatch[1]);
                const date = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
                return date.toISOString();
            }
        }
        
        if (text.includes('day ago')) {
            const date = new Date(now.getTime() - (1 * 24 * 60 * 60 * 1000));
            return date.toISOString();
        }
        
        if (text.includes('yesterday')) {
            const date = new Date(now.getTime() - (1 * 24 * 60 * 60 * 1000));
            return date.toISOString();
        }
        
        if (text.includes('today')) {
            return now.toISOString();
        }
        
        // Handle specific date formats
        // DD.MM.YYYY
        const ddmmyyyyMatch = text.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
        if (ddmmyyyyMatch) {
            const [, day, month, year] = ddmmyyyyMatch;
            const date = new Date(year, month - 1, day);
            return date.toISOString();
        }
        
        // YYYY-MM-DD
        const yyyymmddMatch = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (yyyymmddMatch) {
            const [, year, month, day] = yyyymmddMatch;
            const date = new Date(year, month - 1, day);
            return date.toISOString();
        }
        
        // DD/MM/YYYY
        const ddmmyyyySlashMatch = text.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (ddmmyyyySlashMatch) {
            const [, day, month, year] = ddmmyyyySlashMatch;
            const date = new Date(year, month - 1, day);
            return date.toISOString();
        }
        
        // If we can't parse it, return null
        return null;
    }
}
