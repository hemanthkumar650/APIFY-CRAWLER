export class DataValidator {
    /**
     * Validate if a job object contains all required fields
     */
    isValidJob(job) {
        if (!job || typeof job !== 'object') {
            return false;
        }
        
        // Required fields
        const requiredFields = ['jobId', 'jobTitle', 'companyName', 'jobUrl'];
        
        for (const field of requiredFields) {
            if (!job[field] || typeof job[field] !== 'string' || job[field].trim() === '') {
                return false;
            }
        }
        
        // Validate jobId is not empty
        if (job.jobId.trim() === '') {
            return false;
        }
        
        // Validate jobUrl is a valid URL
        try {
            new URL(job.jobUrl);
        } catch {
            return false;
        }
        
        // Validate companyUrl if provided
        if (job.companyUrl && job.companyUrl.trim() !== '') {
            try {
                new URL(job.companyUrl);
            } catch {
                return false;
            }
        }
        
        // Validate salary structure if provided
        if (job.salary && job.salary !== null) {
            if (typeof job.salary !== 'object') {
                return false;
            }
            
            // If salary is provided, it should have currency
            if (job.salary.currency && typeof job.salary.currency !== 'string') {
                return false;
            }
            
            // If min/max are provided, they should be numbers
            if (job.salary.min !== null && job.salary.min !== undefined && typeof job.salary.min !== 'number') {
                return false;
            }
            
            if (job.salary.max !== null && job.salary.max !== undefined && typeof job.salary.max !== 'number') {
                return false;
            }
        }
        
        // Validate arrays
        if (job.tags && !Array.isArray(job.tags)) {
            return false;
        }
        
        if (job.skills && !Array.isArray(job.skills)) {
            return false;
        }
        
        // Validate postedAt if provided
        if (job.postedAt && job.postedAt !== null) {
            if (typeof job.postedAt !== 'string') {
                return false;
            }
            
            // Check if it's a valid ISO date
            const date = new Date(job.postedAt);
            if (isNaN(date.getTime())) {
                return false;
            }
        }
        
        return true;
    }
    
    /**
     * Clean and normalize job data
     */
    cleanJobData(job) {
        if (!job || typeof job !== 'object') {
            return null;
        }
        
        const cleaned = { ...job };
        
        // Clean string fields
        const stringFields = ['jobId', 'jobTitle', 'companyName', 'location', 'employmentType', 'seniority', 'description'];
        for (const field of stringFields) {
            if (cleaned[field] && typeof cleaned[field] === 'string') {
                cleaned[field] = cleaned[field].trim();
            }
        }
        
        // Clean arrays
        if (cleaned.tags && Array.isArray(cleaned.tags)) {
            cleaned.tags = cleaned.tags.map(tag => tag.trim()).filter(tag => tag !== '');
        }
        
        if (cleaned.skills && Array.isArray(cleaned.skills)) {
            cleaned.skills = cleaned.skills.map(skill => skill.trim()).filter(skill => skill !== '');
        }
        
        // Clean salary
        if (cleaned.salary && cleaned.salary !== null) {
            if (cleaned.salary.currency && typeof cleaned.salary.currency === 'string') {
                cleaned.salary.currency = cleaned.salary.currency.trim().toUpperCase();
            }
            
            if (cleaned.salary.period && typeof cleaned.salary.period === 'string') {
                cleaned.salary.period = cleaned.salary.period.trim().toLowerCase();
            }
        }
        
        return cleaned;
    }
}
