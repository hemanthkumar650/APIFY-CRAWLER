import { Actor } from 'apify';
import { PuppeteerCrawler } from 'crawlee';
import { mkdir } from 'fs/promises';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { ProfesiaAdapter } from './adapters/profesia.js';
import { DataValidator } from './utils/validator.js';
import { generateSummaryReport } from './utils/reportGenerator.js';

await Actor.init();

// Configuration from environment variables with defaults
const config = {
    startUrl: process.env.START_URL || 'https://www.profesia.sk/praca',
    concurrency: parseInt(process.env.CONCURRENCY) || 3,
    maxPages: parseInt(process.env.MAX_PAGES) || 100,
    rateLimitDelay: parseInt(process.env.RATE_LIMIT_DELAY) || 2000,
    maxRequestRetries: parseInt(process.env.MAX_REQUEST_RETRIES) || 3,
};

console.log('Starting Profesia.sk job crawler with config:', config);

// Create output directory
await mkdir('./output', { recursive: true });

// Initialize data storage
const jobs = new Map(); // Using Map for deduplication by jobId
const stats = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    duplicateJobs: 0,
    invalidJobs: 0,
    startTime: new Date(),
};

// Initialize adapters and validators
const profesiaAdapter = new ProfesiaAdapter();
const validator = new DataValidator();

// Create crawler
const crawler = new PuppeteerCrawler({
    maxConcurrency: config.concurrency,
    maxRequestRetries: config.maxRequestRetries,
    requestHandlerTimeoutSecs: 30,
    
    // Add browser configuration
    launchContext: {
        launchOptions: {
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--no-first-run',
                '--no-zygote',
                '--disable-gpu'
            ]
        }
    },
    
    // Add request interception to set proper headers
    preNavigationHooks: [
        async ({ request, page }) => {
            // Set user agent to look like a real browser
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
            
            // Set additional headers
            await page.setExtraHTTPHeaders({
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
            });
        }
    ],
    
    // Rate limiting
    async requestHandler({ request, page, log }) {
        stats.totalRequests++;
        log.info(`Processing: ${request.url}`);
        
        try {
            // Add random delay to be polite
            await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + config.rateLimitDelay));
            
            // Wait for page to load with better error handling
            try {
                await page.waitForSelector('body', { timeout: 15000 });
            } catch (waitError) {
                log.error(`Page load timeout for ${request.url}: ${waitError.message}`);
                throw new Error(`Page load timeout: ${waitError.message}`);
            }
            
            // Check if this is a listing page or detail page
            if (request.url.includes('/praca/') && !request.url.includes('/praca/?')) {
                // This is a job detail page
                await handleJobDetailPage(page, request.url, log);
            } else {
                // This is a listing page
                await handleListingPage(page, request.url, log);
            }
            
            stats.successfulRequests++;
        } catch (error) {
            stats.failedRequests++;
            log.error(`Failed to process ${request.url}: ${error.message}`);
            
            // Don't throw the error, just log it and continue
            // This prevents the entire crawler from stopping on one failed request
            console.error(`Request failed: ${request.url}`, error);
        }
    },
    
    // Handle failed requests
    failedRequestHandler({ request, error, log }) {
        stats.failedRequests++;
        log.error(`Request ${request.url} failed: ${error.message}`);
    },
});

// Handle job detail pages
async function handleJobDetailPage(page, url, log) {
    try {
        const jobData = await profesiaAdapter.extractJobData(page, url);
        
        // Skip if this is a category page (extractJobData returns null)
        if (!jobData) {
            log.info(`Skipping category page: ${url}`);
            return;
        }
        
        // Debug: log what we extracted
        log.info(`Extracted data for ${url}:`, {
            jobId: jobData.jobId,
            jobTitle: jobData.jobTitle,
            companyName: jobData.companyName,
            hasDescription: !!jobData.description
        });
        
        // Validate the extracted data
        if (!validator.isValidJob(jobData)) {
            stats.invalidJobs++;
            log.warning(`Invalid job data for ${url}, skipping. Data:`, jobData);
            return;
        }
        
        // Check for duplicates
        if (jobs.has(jobData.jobId)) {
            stats.duplicateJobs++;
            log.info(`Duplicate job found: ${jobData.jobId}, skipping`);
            return;
        }
        
        // Store the job locally
        jobs.set(jobData.jobId, jobData);
        
        // Store in Apify Dataset (cloud storage)
        await Actor.pushData(jobData);
        
        log.info(`Extracted job: ${jobData.jobTitle} at ${jobData.companyName}`);
        
    } catch (error) {
        log.error(`Error extracting job data from ${url}: ${error.message}`);
        // Don't throw error, just log and continue
        stats.failedRequests++;
    }
}

// Handle listing pages
async function handleListingPage(page, url, log) {
    try {
        const jobUrls = await profesiaAdapter.extractJobUrls(page);
        log.info(`Found ${jobUrls.length} job URLs on listing page`);
        
        // Add job detail pages to the queue
        for (const jobUrl of jobUrls) {
            await crawler.addRequests([{
                url: jobUrl,
                userData: { type: 'job-detail' }
            }]);
        }
        
        // Check if we should continue to next page
        const nextPageUrl = await profesiaAdapter.getNextPageUrl(page);
        if (nextPageUrl && jobs.size < config.maxPages) {
            await crawler.addRequests([{
                url: nextPageUrl,
                userData: { type: 'listing' }
            }]);
        }
        
    } catch (error) {
        log.error(`Error processing listing page ${url}: ${error.message}`);
        throw error;
    }
}

// Start crawling
try {
    await crawler.addRequests([{
        url: config.startUrl,
        userData: { type: 'listing' }
    }]);
    
    await crawler.run();
    
    // Export data
    await exportData();
    
    // Final push to Apify Dataset to ensure all data is stored
    const jobsArray = Array.from(jobs.values());
    console.log(`Final push to Apify Dataset: ${jobsArray.length} jobs`);
    
    // Generate summary report
    await generateSummaryReport(jobs, stats);
    
} catch (error) {
    console.error('Crawling failed:', error);
    
    // Provide helpful error messages for common issues
    if (error.code === 'EBUSY' || error.code === 'EACCES') {
        console.error('\nTip: The CSV file might be open in Excel or another application.');
        console.error('   Please close the file and try again, or check the backup file that was created.');
    } else if (error.code === 'ENOENT') {
        console.error('\nTip: A required file or directory is missing.');
        console.error('   Please check that all required files are present.');
    } else if (error.message.includes('timeout')) {
        console.error('\nTip: The request timed out. This might be due to slow network or server issues.');
        console.error('   Try running the crawler again or check your internet connection.');
    }
    
    process.exit(1);
} finally {
    await Actor.exit();
}

// Export data to files
async function exportData() {
    const jobsArray = Array.from(jobs.values());
    
    // Export to JSON
    const jsonPath = join('./output', 'jobs.json');
    await writeFile(jsonPath, JSON.stringify(jobsArray, null, 2));
    
    // Export to CSV with retry logic
    const csvPath = join('./output', 'jobs.csv');
    const csvContent = convertToCSV(jobsArray);
    await writeFileWithRetry(csvPath, csvContent, 3);
}

// Write file with retry logic for handling locked files
async function writeFileWithRetry(filePath, content, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            await writeFile(filePath, content);
            return; // Success, exit the function
        } catch (error) {
            if (error.code === 'EBUSY' || error.code === 'EACCES') {
                if (attempt === maxRetries) {
                    // Last attempt failed, try with a different filename
                    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                    const backupPath = filePath.replace('.csv', `_${timestamp}.csv`);
                    console.log(`Original file is locked, saving to backup: ${backupPath}`);
                    await writeFile(backupPath, content);
                    console.log(`Exported to backup file: ${backupPath}`);
                    return;
                } else {
                    // Wait before retrying
                    const delay = attempt * 1000; // 1s, 2s, 3s delays
                    console.log(`File is locked (attempt ${attempt}/${maxRetries}), retrying in ${delay}ms...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            } else {
                // Different error, don't retry
                throw error;
            }
        }
    }
}

// Convert jobs array to CSV format - only essential fields
function convertToCSV(jobs) {
    if (jobs.length === 0) return '';
    
    // Essential fields only as specified
    const headers = [
        'jobId', 'jobTitle', 'companyName', 
        'salaryMin', 'salaryMax', 'salaryCurrency', 'salaryPeriod',
        'employmentType', 'seniority', 'tags', 'skills',
        'postedAt', 'jobUrl', 'description',
        'languageSkills', 'yearsOfExperience'
    ];
    
    const rows = jobs.map(job => [
        job.jobId,
        `"${(job.jobTitle || '').replace(/"/g, '""')}"`,
        `"${(job.companyName || '').replace(/"/g, '""')}"`,
        job.salary?.min || '',
        job.salary?.max || '',
        job.salary?.currency || '',
        job.salary?.period || '',
        `"${(job.employmentType || '').replace(/"/g, '""')}"`,
        `"${(job.seniority || '').replace(/"/g, '""')}"`,
        `"${(job.tags || []).join(', ').replace(/"/g, '""')}"`,
        `"${(job.skills || []).join(', ').replace(/"/g, '""')}"`,
        job.postedAt || '',
        job.jobUrl || '',
        `"${(job.description || '').replace(/"/g, '""')}"`,
        `"${(job.languageSkills || []).join(', ').replace(/"/g, '""')}"`,
        `"${(job.yearsOfExperience || '').replace(/"/g, '""')}"`
    ]);
    
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}