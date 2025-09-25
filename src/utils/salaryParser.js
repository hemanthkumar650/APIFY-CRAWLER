export class SalaryParser {
    /**
     * Parse salary information from text
     * Handles various formats like "€1,200 - 2,500/month", "od 1200€", etc.
     */
    parseSalary(salaryText) {
        if (!salaryText || typeof salaryText !== 'string') {
            return null;
        }
        
        const text = salaryText.toLowerCase().trim();
        
        // If no salary information, return null
        if (text === '' || text.includes('dohoda') || text.includes('negotiable') || text.includes('dohodou')) {
            return null;
        }
        
        // Extract currency
        let currency = 'EUR';
        if (text.includes('€') || text.includes('eur')) {
            currency = 'EUR';
        } else if (text.includes('$') || text.includes('usd')) {
            currency = 'USD';
        } else if (text.includes('£') || text.includes('gbp')) {
            currency = 'GBP';
        }
        
        // Extract period
        let period = 'month';
        if (text.includes('rok') || text.includes('year') || text.includes('ročne') || text.includes('ročný')) {
            period = 'year';
        } else if (text.includes('hodina') || text.includes('hour') || text.includes('hodinový')) {
            period = 'hour';
        } else if (text.includes('deň') || text.includes('day') || text.includes('denný')) {
            period = 'day';
        } else if (text.includes('mesiac') || text.includes('month') || text.includes('mesačný')) {
            period = 'month';
        }
        
        // Extract numbers using regex - handle Slovak formats
        const numbers = text.match(/\d{1,3}(?:[,\s]\d{3})*(?:\.\d{2})?|\d+/g);
        
        if (!numbers || numbers.length === 0) {
            return null;
        }
        
        // Clean and convert numbers
        const cleanNumbers = numbers.map(num => {
            return parseFloat(num.replace(/[,\s]/g, ''));
        }).filter(num => !isNaN(num));
        
        if (cleanNumbers.length === 0) {
            return null;
        }
        
        // Filter out unrealistic salary numbers (too small to be monthly salaries)
        const realisticSalaries = cleanNumbers.filter(num => {
            // For monthly salaries, filter out numbers that are too small
            if (period === 'month' && num < 100) {
                return false;
            }
            // For hourly rates, filter out numbers that are too high for hourly
            if (period === 'hour' && num > 100) {
                return false;
            }
            // For yearly salaries, filter out numbers that are too small
            if (period === 'year' && num < 1000) {
                return false;
            }
            return true;
        });
        
        // If no realistic salaries found, try to be more lenient
        const finalNumbers = realisticSalaries.length > 0 ? realisticSalaries : cleanNumbers;
        
        if (finalNumbers.length === 0) {
            return null;
        }
        
        // Determine min and max
        let min, max;
        
        if (finalNumbers.length === 1) {
            // Single number - could be min or max
            if (text.includes('od') || text.includes('from') || text.includes('min')) {
                min = finalNumbers[0];
            } else if (text.includes('do') || text.includes('to') || text.includes('max')) {
                max = finalNumbers[0];
            } else {
                // Assume it's a fixed salary
                min = max = finalNumbers[0];
            }
        } else {
            // Multiple numbers - assume range
            min = Math.min(...finalNumbers);
            max = Math.max(...finalNumbers);
        }
        
        return {
            min: min || null,
            max: max || null,
            currency: currency,
            period: period
        };
    }
}
