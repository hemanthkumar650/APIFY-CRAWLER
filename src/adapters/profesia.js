import { SalaryParser } from '../utils/salaryParser.js';
import { DateParser } from '../utils/dateParser.js';

export class ProfesiaAdapter {
    constructor() {
        this.salaryParser = new SalaryParser();
        this.dateParser = new DateParser();
    }

    /**
     * Get the next page URL for pagination
     */
    async getNextPageUrl(page) {
        try {
            const nextPageUrl = await page.evaluate(() => {
                // Look for common pagination patterns
                const nextLink = document.querySelector('a[rel="next"]') ||
                                document.querySelector('.pagination .next a') ||
                                document.querySelector('.pagination a:last-child') ||
                                document.querySelector('a[aria-label="Next"]') ||
                                document.querySelector('a[aria-label="Ďalšia"]') ||
                                document.querySelector('a[title="Ďalšia"]') ||
                                document.querySelector('a[title="Next"]');
                
                if (nextLink && nextLink.href) {
                    return nextLink.href;
                }
                
                // Look for "Ďalšia" or "Next" text links
                const links = document.querySelectorAll('a');
                for (const link of links) {
                    const text = link.textContent?.toLowerCase().trim();
                    if (text === 'ďalšia' || text === 'next' || text === '>') {
                        return link.href;
                    }
                }
                
                return null;
            });
            
            return nextPageUrl;
        } catch (error) {
            console.error('Error getting next page URL:', error);
            return null;
        }
    }

    /**
     * Extract job URLs from a listing page
     */
    async extractJobUrls(page) {
        try {
            // Wait for job listings to load - try multiple selectors
            await page.waitForSelector('body', { timeout: 10000 });
            
            // Wait a bit more for dynamic content
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Debug: Get page title and some basic info
            const pageInfo = await page.evaluate(() => {
                return {
                    title: document.title,
                    url: window.location.href
                };
            });
            console.log('Processing page:', pageInfo.title);
            
            const jobUrls = await page.evaluate(() => {
                // Try multiple selectors for job links
                const jobLinks = document.querySelectorAll('a[href*="/praca/"]');
                console.log('Found', jobLinks.length, 'job links');
                
                const urls = Array.from(jobLinks).map(link => {
                    const href = link.getAttribute('href');
                    const fullUrl = href.startsWith('http') ? href : `https://www.profesia.sk${href}`;
                    console.log('Processing URL:', fullUrl);
                    return fullUrl;
                });
                
                console.log('All URLs found:', urls);
                
                // Filter out listing pages and keep only job detail pages
                const filteredUrls = urls.filter(url => {
                    // Job detail URLs typically have format: /praca/company-name/job-id or /praca/job-id
                    const isJobDetail = url.includes('/praca/') && 
                                      !url.includes('/praca/?') && 
                                      !url.endsWith('/praca') &&
                                      !url.endsWith('/praca/') &&
                                      // Employment type categories
                                      !url.includes('/praca/na-dohodu') &&
                                      !url.includes('/praca/plny-uvazok') &&
                                      !url.includes('/praca/ciastocny-uvazok') &&
                                      !url.includes('/praca/brigady') &&
                                      !url.includes('/praca/remote') &&
                                      !url.includes('/praca/doma') &&
                                      // Job category pages that are being incorrectly processed
                                      !url.includes('/praca/operator-vyroby') &&
                                      !url.includes('/praca/predavac') &&
                                      !url.includes('/praca/skladnik') &&
                                      !url.includes('/praca/administrativny-pracovnik-referent') &&
                                      !url.includes('/praca/zoznam-lokalit') &&
                                      !url.includes('/praca/zoznam-pozicii') &&
                                      !url.includes('/praca/internship-staz') &&
                                      !url.includes('/praca/zivnost') &&
                                      !url.includes('/praca/skrateny-uvazok') &&
                                      !url.includes('/praca/administrativa') &&
                                      !url.includes('/praca/personalne-agentury') &&
                                      !url.includes('/praca/top-klienti') &&
                                      !url.includes('/praca/anglicky-jazyk') &&
                                      !url.includes('/praca/slovensky-jazyk') &&
                                      !url.includes('/praca/nemecky-jazyk') &&
                                      !url.includes('/praca/madarsky-jazyk') &&
                                      !url.includes('/praca/zoznam-jazykovych-znalosti') &&
                                      // Region categories
                                      !url.includes('/praca/bratislavsky-kraj') &&
                                      !url.includes('/praca/banskobystricky-kraj') &&
                                      !url.includes('/praca/zilinsky-kraj') &&
                                      !url.includes('/praca/trenciansky-kraj') &&
                                      !url.includes('/praca/trnavsky-kraj') &&
                                      !url.includes('/praca/nitriansky-kraj') &&
                                      !url.includes('/praca/presovsky-kraj') &&
                                      !url.includes('/praca/kosicky-kraj') &&
                                      !url.includes('/praca/zahranicie') &&
                                      // Industry categories
                                      !url.includes('/praca/administracia') &&
                                      !url.includes('/praca/doprava-spedicia-logistika') &&
                                      !url.includes('/praca/vyroba') &&
                                      !url.includes('/praca/obchod') &&
                                      !url.includes('/praca/it-telekomunikacie') &&
                                      !url.includes('/praca/zdravotnictvo') &&
                                      !url.includes('/praca/vzdelavanie') &&
                                      !url.includes('/praca/pozemne-stavby') &&
                                      !url.includes('/praca/gastronomia') &&
                                      !url.includes('/praca/pozemne-stavby') &&
                                      // Other category pages
                                      !url.includes('/praca/zamestnavatelia') &&
                                      !url.includes('/praca/zoznam-pracovnych-oblasti') &&
                                      !url.includes('/praca/zoznam-spolocnosti') &&
                                      url.split('/').length > 4 && // Job detail URLs have more path segments
                                      !url.match(/\/praca\/[a-z-]+$/); // Exclude category pages that end with just category name
                    console.log('URL', url, 'is job detail:', isJobDetail);
                    return isJobDetail;
                });
                
                console.log('Filtered job URLs:', filteredUrls);
                return filteredUrls;
            });
            
            return jobUrls;
        } catch (error) {
            console.error('Error extracting job URLs:', error);
            return [];
        }
    }

    /**
     * Get the next page URL for pagination
     */
    async getNextPageUrl(page) {
        try {
            const nextPageUrl = await page.evaluate(() => {
                const nextLink = document.querySelector('.pagination .next a');
                if (nextLink) {
                    const href = nextLink.getAttribute('href');
                    return href.startsWith('http') ? href : `https://www.profesia.sk${href}`;
                }
                return null;
            });
            
            return nextPageUrl;
        } catch (error) {
            console.error('Error getting next page URL:', error);
            return null;
        }
    }

    /**
     * Extract job data from a job detail page
     */
    async extractJobData(page, url) {
        try {
            // Wait for the main content to load - try multiple possible selectors
            await page.waitForSelector('body', { timeout: 10000 });
            
            // Wait a bit more for dynamic content
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const jobData = await page.evaluate((pageUrl) => {
                // Extract job ID from URL - handle different URL patterns
                let jobId = pageUrl.split('/').pop();
                if (jobId.includes('?')) {
                    jobId = jobId.split('?')[0];
                }
                
                // If this looks like a category page, skip it
                if (jobId.includes('na-dohodu') || jobId.includes('brigady') || jobId.includes('plny-uvazok') || 
                    jobId.includes('ciastocny-uvazok') || jobId.includes('remote') || jobId.includes('doma') ||
                    jobId.includes('operator-vyroby') || jobId.includes('predavac') || jobId.includes('skladnik') ||
                    jobId.includes('administrativny-pracovnik-referent') || jobId.includes('zoznam-lokalit') ||
                    jobId.includes('zoznam-pozicii') || jobId.includes('internship-staz') || jobId.includes('zivnost') ||
                    jobId.includes('skrateny-uvazok') || jobId.includes('administrativa') || jobId.includes('personalne-agentury') ||
                    jobId.includes('top-klienti') || jobId.includes('anglicky-jazyk') || jobId.includes('slovensky-jazyk') ||
                    jobId.includes('nemecky-jazyk') || jobId.includes('madarsky-jazyk') || jobId.includes('zoznam-jazykovych-znalosti') ||
                    jobId.includes('bratislavsky-kraj') || jobId.includes('banskobystricky-kraj') || 
                    jobId.includes('zilinsky-kraj') || jobId.includes('trenciansky-kraj') || 
                    jobId.includes('trnavsky-kraj') || jobId.includes('nitriansky-kraj') || 
                    jobId.includes('presovsky-kraj') || jobId.includes('kosicky-kraj') || 
                    jobId.includes('zahranicie') || jobId.includes('administracia') || 
                    jobId.includes('doprava-spedicia-logistika') || jobId.includes('vyroba') || 
                    jobId.includes('obchod') || jobId.includes('it-telekomunikacie') || 
                    jobId.includes('zdravotnictvo') || jobId.includes('vzdelavanie') || 
                    jobId.includes('pozemne-stavby') || jobId.includes('gastronomia') || 
                    jobId.includes('zamestnavatelia') || jobId.includes('zoznam-pracovnych-oblasti') || 
                    jobId.includes('zoznam-spolocnosti')) {
                    return null; // Skip category pages
                }
                
                // Validate that we have a proper job ID (should start with letter and contain numbers)
                if (!jobId || jobId.length < 3 || !jobId.match(/^[A-Z][A-Z0-9]+$/)) {
                    return null; // Skip if no valid job ID
                }
                
                // Helper function to clean text content and remove HTML/CSS
                function cleanText(text) {
                    if (!text) return '';
                    // Remove HTML tags, CSS styles, and clean up
                    return text
                        .replace(/<[^>]*>/g, '') // Remove HTML tags
                        .replace(/\{[^}]*\}/g, '') // Remove CSS styles
                        .replace(/[{}]/g, '') // Remove remaining braces
                        .replace(/none;color/g, '') // Remove specific CSS artifacts
                        .replace(/@media[^{]*\{[^}]*\}/g, '') // Remove media queries
                        .replace(/@font-face[^{]*\{[^}]*\}/g, '') // Remove font-face rules
                        .replace(/@keyframes[^{]*\{[^}]*\}/g, '') // Remove keyframes
                        .replace(/\.\w+[^{]*\{[^}]*\}/g, '') // Remove CSS class rules
                        .replace(/dataLayer\s*=\s*\[[^\]]*\];?/g, '') // Remove dataLayer
                        .replace(/if\s*\([^)]*\)\s*\{[^}]*\}/g, '') // Remove if statements
                        .replace(/var\s+\w+\s*=[^;]*;/g, '') // Remove var declarations
                        .replace(/function\s+\w+[^{]*\{[^}]*\}/g, '') // Remove function declarations
                        .replace(/\s+/g, ' ') // Normalize whitespace
                        .trim();
                }
                
                // Helper function to extract text from element safely
                function extractText(selectors) {
                    for (const selector of selectors) {
                        const element = document.querySelector(selector);
                        if (element && element.textContent) {
                            const text = cleanText(element.textContent);
                            // More strict validation to avoid CSS/HTML content
                            if (text && 
                                text.length > 0 && 
                                text.length < 500 && 
                                !text.includes('{') && 
                                !text.includes('}') &&
                                !text.includes('@media') &&
                                !text.includes('@font-face') &&
                                !text.includes('dataLayer') &&
                                !text.includes('function') &&
                                !text.includes('var ') &&
                                !text.includes('if (') &&
                                !text.includes('.nsm7Bb') &&
                                !text.includes('.Bz112c') &&
                                !text.includes('.P1ekSe') &&
                                !text.includes('nth-child') &&
                                !text.includes('>div') &&
                                !text.includes('PROFESIA.SK |') &&
                                text !== 'PROFESIA.SK') {
                                return text;
                            }
                        }
                    }
                    return '';
                }
                
                // Extract job title - look for main heading
                const jobTitle = extractText([
                    'h1',
                    '.offer-title',
                    '.job-title',
                    '.title',
                    '[data-testid="job-title"]'
                ]);
                
                // Extract company name - look for company info
                const companyName = extractText([
                    '.company-name',
                    '.employer-name',
                    '.company',
                    '[data-testid="company-name"]',
                    '.company-link',
                    'h2'
                ]);
                
                // Extract location - look for location info with more specific selectors
                let location = extractText([
                    '.location',
                    '.job-location',
                    '[data-testid="location"]',
                    '.address',
                    '.place',
                    '.lokalita',
                    '.job-address',
                    '.workplace',
                    '.miesto-prace'
                ]);
                
                // If location not found, try to extract from job details
                if (!location) {
                    // Look for specific location patterns in the page
                    const locationPatterns = [

                        'Miesto práce',
                        
                        'Lokalita',
                        'Adresa',
                        'Miesto',
                        'Lokácia'
                    ];
                    
                    for (const pattern of locationPatterns) {
                        const elements = document.querySelectorAll('*');
                        for (const el of elements) {
                            if (el.textContent && el.textContent.includes(pattern)) {
                                const text = cleanText(el.textContent);
                                if (text && text.includes(':')) {
                                    const parts = text.split(':');
                                    if (parts.length > 1) {
                                        const potentialLocation = parts[1].trim();
                                        if (potentialLocation && 
                                            potentialLocation.length > 0 && 
                                            potentialLocation.length < 100 &&
                                            !potentialLocation.includes('{') &&
                                            !potentialLocation.includes('}') &&
                                            !potentialLocation.includes('PROFESIA.SK') &&
                                            !potentialLocation.includes('nth-child')) {
                                            location = potentialLocation;
                                            break;
                                        }
                                    }
                                }
                            }
                        }
                        if (location) break;
                    }
                }
                
                // Extract salary information - look for salary patterns
                let salaryText = extractText([
                    '.salary',
                    '.job-salary',
                    '[data-testid="salary"]',
                    '.wage',
                    '.mzda',
                    '.plat',
                    '.mzdové podmienky',
                    '.odmena'
                ]);
                
                // If salary not found, try to extract from job details
                if (!salaryText) {
                    const salaryPatterns = [
                        'Mzdové podmienky',
                        'Plat',
                        'Odmena',
                        'Mzda'
                    ];
                    
                    for (const pattern of salaryPatterns) {
                        const elements = document.querySelectorAll('*');
                        for (const el of elements) {
                            if (el.textContent && el.textContent.includes(pattern)) {
                                const text = cleanText(el.textContent);
                                if (text && (text.includes('€') || text.includes('EUR')) && 
                                    !text.includes('{') && 
                                    !text.includes('}') &&
                                    !text.includes('PROFESIA.SK') &&
                                    text.length < 200 &&
                                    // Avoid complex salary descriptions with multiple rates
                                    !text.includes('=') &&
                                    !text.includes('+') &&
                                    !text.includes('bonus') &&
                                    !text.includes('odmena')) {
                                    salaryText = text;
                                    break;
                                }
                            }
                        }
                        if (salaryText) break;
                    }
                }
                
                // Extract employment type - more specific approach
                let employmentType = extractText([
                    '.employment-type',
                    '.job-type',
                    '[data-testid="employment-type"]',
                    '.typ-prace',
                    '.uvazok',
                    '.druh-pracovneho-pomeru',
                    '.work-type',
                    '.contract-type'
                ]);
                
                // If employment type not found, try to extract from job details
                if (!employmentType) {
                    const employmentPatterns = [
                        'Druh pracovného pomeru',
                        'plný úväzok',
                        'čiastočný úväzok',
                        'brigáda',
                        'živnosť'
                    ];
                    
                    for (const pattern of employmentPatterns) {
                        const elements = document.querySelectorAll('*');
                        for (const el of elements) {
                            if (el.textContent && el.textContent.includes(pattern)) {
                                const text = cleanText(el.textContent);
                                if (text && (text.includes('úväzok') || text.includes('brigáda') || text.includes('živnosť')) && 
                                    !text.includes('{') && 
                                    !text.includes('}') &&
                                    !text.includes('PROFESIA.SK') &&
                                    text.length < 200) {
                                    // Extract just the employment type, not the entire text
                                    if (text.includes('plný úväzok')) {
                                        employmentType = 'plný úväzok';
                                    } else if (text.includes('čiastočný úväzok')) {
                                        employmentType = 'čiastočný úväzok';
                                    } else if (text.includes('brigáda')) {
                                        employmentType = 'brigáda';
                                    } else if (text.includes('živnosť')) {
                                        employmentType = 'živnosť';
                                    } else {
                                        employmentType = text;
                                    }
                                    break;
                                }
                            }
                        }
                        if (employmentType) break;
                    }
                }
                
                // Extract seniority level - more specific approach
                let seniority = extractText([
                    '.seniority',
                    '.experience-level',
                    '[data-testid="seniority"]',
                    '.seniorita',
                    '.uroven',
                    '.pozícia',
                    '.experience',
                    '.level'
                ]);
                
                // If seniority not found, try to extract from job details with more specific patterns
                if (!seniority) {
                    const seniorityPatterns = [
                        'Požiadavky na skúsenosti',
                        'Skúsenosti',
                        'Úroveň',
                        'junior',
                        'senior',
                        'medior',
                        'začiatočník',
                        'pokročilý',
                        'expert',
                        'absolvent'
                    ];
                    
                    for (const pattern of seniorityPatterns) {
                        const elements = document.querySelectorAll('*');
                        for (const el of elements) {
                            if (el.textContent && el.textContent.includes(pattern)) {
                                const text = cleanText(el.textContent);
                                // More strict validation for seniority - avoid job metadata
                                if (text && 
                                    text.length > 0 && 
                                    text.length < 200 &&
                                    !text.includes('{') && 
                                    !text.includes('}') &&
                                    !text.includes('PROFESIA.SK') &&
                                    !text.includes('dataLayer') &&
                                    !text.includes('function') &&
                                    !text.includes('@media') &&
                                    !text.includes('.nsm7Bb') &&
                                    !text.includes('.Bz112c') &&
                                    !text.includes('.P1ekSe') &&
                                    !text.includes('nth-child') &&
                                    !text.includes('>div') &&
                                    !text.includes('if (') &&
                                    !text.includes('var ') &&
                                    !text.includes('ID:') &&
                                    !text.includes('Dátum zverejnenia') &&
                                    !text.includes('lokalita:') &&
                                    !text.includes('Pozícia:') &&
                                    !text.includes('Spoločnosť:') &&
                                    !text.includes('Základná zložka mzdy') &&
                                    (text.includes('junior') || text.includes('senior') || text.includes('medior') || 
                                     text.includes('začiatočník') || text.includes('pokročilý') || text.includes('expert') ||
                                     text.includes('absolvent') || text.includes('Požiadavky na skúsenosti') || 
                                     text.includes('Skúsenosti') || text.includes('Úroveň'))) {
                                    seniority = text;
                                    break;
                                }
                            }
                        }
                        if (seniority) break;
                    }
                }
                
                // Extract tags/skills - improved approach
                const tags = [];
                const skills = [];
                
                // Try to extract tags from common selectors
                const tagElements = document.querySelectorAll('.tag, .badge, .label, .skill-tag');
                tagElements.forEach(el => {
                    const text = cleanText(el.textContent);
                    if (text && text.length > 0 && text.length < 100 && text !== 'Tip' && !text.includes('{')) {
                        tags.push(text);
                    }
                });
                
                // Try to extract skills from requirements
                const skillElements = document.querySelectorAll('.requirements li, .skills li, .qualifications li, .požiadavky li');
                skillElements.forEach(el => {
                    const text = cleanText(el.textContent);
                    if (text && text.length > 0 && text.length < 200 && !text.includes('{')) {
                        skills.push(text);
                    }
                });
                
                // Extract posted date
                let postedAtText = extractText([
                    '.posted-date',
                    '.job-date',
                    '[data-testid="posted-date"]',
                    '.date',
                    '.datum',
                    '.publikovane',
                    '.zverejnenie'
                ]);
                
                // If posted date not found, try to extract from job details
                if (!postedAtText) {
                    const dateElements = document.querySelectorAll('*');
                    for (const el of dateElements) {
                        if (el.textContent && (
                            el.textContent.includes('Dátum zverejnenia') ||
                                           el.textContent.includes('pred') ||
                                           el.textContent.includes('dňami') ||
                            el.textContent.includes('dňom')
                        )) {
                            const text = cleanText(el.textContent);
                            if (text && (text.includes('pred') || text.includes('dňami') || text.includes('dňom')) && !text.includes('{')) {
                                postedAtText = text;
                                break;
                            }
                        }
                    }
                }
                
                // Extract job description
                let description = extractText([
                    '.job-description',
                    '.description',
                    '.content',
                    '.job-content',
                    '[data-testid="description"]',
                    '.offer-description',
                    '.job-details'
                ]);
                
                // If description not found, try to extract from job details
                if (!description) {
                    const descPatterns = [
                        'Náplň práce',
                        'Popis práce',
                        'Informácie o pracovnom mieste',
                        'Náplň práce, právomoci a zodpovednosti'
                    ];
                    
                    for (const pattern of descPatterns) {
                        const elements = document.querySelectorAll('*');
                        for (const el of elements) {
                            if (el.textContent && el.textContent.includes(pattern)) {
                                const text = cleanText(el.textContent);
                                if (text && 
                                    text.length > 100 && 
                                    text.length < 2000 &&
                                    !text.includes('{') && 
                                    !text.includes('}') &&
                                    !text.includes('PROFESIA.SK') &&
                                    !text.includes('dataLayer') &&
                                    !text.includes('function') &&
                                    !text.includes('@media') &&
                                    !text.includes('.nsm7Bb') &&
                                    !text.includes('.Bz112c')) {
                                    description = text;
                                    break;
                                }
                            }
                        }
                        if (description) break;
                    }
                }
                
                // Extract company URL - comprehensive approach
                let companyUrl = '';
                
                // Try multiple selectors for company URLs
                const companyUrlSelectors = [
                    '.company-link a',
                    '.employer-link a', 
                    '.company a',
                    '.employer a',
                    'a[href*="/company/"]',
                    'a[href*="/employer/"]',
                    'a[href*="linkedin.com/company/"]',
                    'a[href*="facebook.com/"]',
                    'a[href*="twitter.com/"]',
                    'a[href*="instagram.com/"]',
                    'a[href*="youtube.com/"]',
                    'a[href*=".sk"]',
                    'a[href*=".com"]',
                    'a[href*=".eu"]',
                    'a[href*="www."]',
                    'a[href^="http"]'
                ];
                
                for (const selector of companyUrlSelectors) {
                    const element = document.querySelector(selector);
                    if (element && element.href) {
                        const href = element.href;
                        // Filter out Profesia URLs and other non-company URLs
                        if (!href.includes('profesia.sk') && 
                            !href.includes('linkedin.com/company/profesia') &&
                            !href.includes('facebook.com/profesia') &&
                            !href.includes('twitter.com/profesia') &&
                            !href.includes('instagram.com/profesia') &&
                            !href.includes('youtube.com/profesia') &&
                            href.startsWith('http')) {
                            companyUrl = href;
                            break;
                        }
                    }
                }
                
                // If still no company URL found, try to find company website in text
                if (!companyUrl) {
                    const allLinks = document.querySelectorAll('a[href]');
                    for (const link of allLinks) {
                        const href = link.href;
                        const text = link.textContent?.toLowerCase() || '';
                        
                        // Look for company website patterns
                        if (href.startsWith('http') && 
                            !href.includes('profesia.sk') &&
                            !href.includes('linkedin.com/company/profesia') &&
                            (text.includes('web') || 
                             text.includes('stránka') || 
                             text.includes('website') ||
                             text.includes('www') ||
                             href.includes('.sk') ||
                             href.includes('.com') ||
                             href.includes('.eu'))) {
                            companyUrl = href;
                            break;
                        }
                    }
                }
                
                // If still no company URL found, try to construct it from company name
                if (!companyUrl && companyName) {
                    const cleanCompanyName = companyName.toLowerCase()
                        .replace(/[^a-z0-9\s]/g, '')
                        .replace(/\s+/g, '-')
                        .trim();
                    companyUrl = `https://www.profesia.sk/praca/${cleanCompanyName}/`;
                }
                
                // Extract language skills
                const languageSkills = [];
                const languagePatterns = [
                    'Anglický jazyk',
                    'Nemecký jazyk', 
                    'Francúzsky jazyk',
                    'Španielsky jazyk',
                    'Taliansky jazyk',
                    'Ruský jazyk',
                    'Maďarský jazyk',
                    'Český jazyk',
                    'Poľský jazyk',
                    'Slovenský jazyk',
                    'English',
                    'German',
                    'French',
                    'Spanish',
                    'Italian',
                    'Russian',
                    'Hungarian',
                    'Czech',
                    'Polish'
                ];
                
                // Look for language requirements in the page
                const allElements = document.querySelectorAll('*');
                for (const el of allElements) {
                    if (el.textContent) {
                        const text = cleanText(el.textContent);
                        if (text && text.length < 500 && !text.includes('{') && !text.includes('}')) {
                            for (const pattern of languagePatterns) {
                                if (text.includes(pattern)) {
                                    // Extract language level if mentioned
                                    let languageSkill = pattern;
                                    if (text.includes('A1') || text.includes('A2')) {
                                        languageSkill += ' - Začiatočník';
                                    } else if (text.includes('B1')) {
                                        languageSkill += ' - Mierne pokročilý (B1)';
                                    } else if (text.includes('B2')) {
                                        languageSkill += ' - Stredne pokročilý (B2)';
                                    } else if (text.includes('C1')) {
                                        languageSkill += ' - Pokročilý (C1)';
                                    } else if (text.includes('C2')) {
                                        languageSkill += ' - Expert (C2)';
                                    } else if (text.includes('začiatočník')) {
                                        languageSkill += ' - Začiatočník';
                                    } else if (text.includes('pokročilý')) {
                                        languageSkill += ' - Pokročilý';
                                    } else if (text.includes('expert')) {
                                        languageSkill += ' - Expert';
                                    }
                                    
                                    if (!languageSkills.includes(languageSkill)) {
                                        languageSkills.push(languageSkill);
                                    }
                                }
                            }
                        }
                    }
                }
                
                // Extract years of experience
                let yearsOfExperience = '';
                const experiencePatterns = [
                    'rokov praxe',
                    'roky praxe', 
                    'rok praxe',
                    'skúsenosti',
                    'prax',
                    'experience',
                    'years of experience',
                    'year of experience'
                ];
                
                for (const pattern of experiencePatterns) {
                    const elements = document.querySelectorAll('*');
                    for (const el of elements) {
                        if (el.textContent && el.textContent.includes(pattern)) {
                            const text = cleanText(el.textContent);
                            if (text && text.length < 300 && !text.includes('{') && !text.includes('}')) {
                                // Look for numbers followed by experience keywords
                                const numberMatch = text.match(/(\d+)\s*(rokov?|roky|rok|years?|year)\s*(praxe|experience|skúsenosti|prax)/i);
                                if (numberMatch) {
                                    yearsOfExperience = `${numberMatch[1]} ${numberMatch[2]} ${numberMatch[3]}`;
                                    break;
                                }
                                // Look for experience ranges
                                const rangeMatch = text.match(/(\d+)\s*-\s*(\d+)\s*(rokov?|roky|rok|years?|year)\s*(praxe|experience|skúsenosti|prax)/i);
                                if (rangeMatch) {
                                    yearsOfExperience = `${rangeMatch[1]}-${rangeMatch[2]} ${rangeMatch[3]} ${rangeMatch[4]}`;
                                    break;
                                }
                                // Look for "minimálne" or "aspoň"
                                const minMatch = text.match(/(minimálne|aspoň|at least)\s*(\d+)\s*(rokov?|roky|rok|years?|year)\s*(praxe|experience|skúsenosti|prax)/i);
                                if (minMatch) {
                                    yearsOfExperience = `Minimálne ${minMatch[2]} ${minMatch[3]} ${minMatch[4]}`;
                                    break;
                                }
                            }
                        }
                    }
                    if (yearsOfExperience) break;
                }
                
                return {
                    jobId,
                    jobTitle,
                    companyName,
                    salaryText,
                    employmentType,
                    seniority,
                    tags,
                    skills,
                    postedAtText,
                    description,
                    jobUrl: pageUrl,
                    languageSkills,
                    yearsOfExperience
                };
            }, url);
            
            // Parse salary information
            const salary = this.salaryParser.parseSalary(jobData.salaryText);
            
            // Parse posted date
            const postedAt = this.dateParser.parseDate(jobData.postedAtText);
            
            // Combine all data - only essential fields
            const finalJobData = {
                jobId: jobData.jobId,
                jobTitle: jobData.jobTitle,
                companyName: jobData.companyName,
                salary: salary,
                employmentType: jobData.employmentType,
                seniority: jobData.seniority,
                tags: jobData.tags,
                skills: jobData.skills,
                postedAt: postedAt,
                jobUrl: jobData.jobUrl,
                description: jobData.description,
                languageSkills: jobData.languageSkills,
                yearsOfExperience: jobData.yearsOfExperience
            };
            
            return finalJobData;
            
        } catch (error) {
            console.error('Error extracting job data:', error);
            throw error;
        }
    }
}