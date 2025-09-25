import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function generateSummaryReport(jobs, stats) {
    const jobsArray = Array.from(jobs.values());
    
    // Calculate statistics
    const totalJobs = jobsArray.length;
    const endTime = new Date();
    const duration = Math.round((endTime - stats.startTime) / 1000);
    
    // Top locations
    const locationCounts = {};
    jobsArray.forEach(job => {
        if (job.location) {
            locationCounts[job.location] = (locationCounts[job.location] || 0) + 1;
        }
    });
    const topLocations = Object.entries(locationCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([location, count]) => ({ location, count, percentage: ((count / totalJobs) * 100).toFixed(1) }));
    
    // Top skills
    const skillCounts = {};
    jobsArray.forEach(job => {
        if (job.skills && Array.isArray(job.skills)) {
            job.skills.forEach(skill => {
                skillCounts[skill] = (skillCounts[skill] || 0) + 1;
            });
        }
    });
    const topSkills = Object.entries(skillCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([skill, count]) => ({ skill, count, percentage: ((count / totalJobs) * 100).toFixed(1) }));
    
    // Top tags
    const tagCounts = {};
    jobsArray.forEach(job => {
        if (job.tags && Array.isArray(job.tags)) {
            job.tags.forEach(tag => {
                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
            });
        }
    });
    const topTags = Object.entries(tagCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([tag, count]) => ({ tag, count, percentage: ((count / totalJobs) * 100).toFixed(1) }));
    
    // Employment type distribution
    const employmentTypeCounts = {};
    jobsArray.forEach(job => {
        if (job.employmentType) {
            employmentTypeCounts[job.employmentType] = (employmentTypeCounts[job.employmentType] || 0) + 1;
        }
    });
    
    // Seniority distribution
    const seniorityCounts = {};
    jobsArray.forEach(job => {
        if (job.seniority) {
            seniorityCounts[job.seniority] = (seniorityCounts[job.seniority] || 0) + 1;
        }
    });
    
    // Salary statistics
    const salaries = jobsArray.filter(job => job.salary && job.salary.min !== null);
    const salaryStats = {
        totalWithSalary: salaries.length,
        averageMin: 0,
        averageMax: 0,
        currencyDistribution: {}
    };
    
    if (salaries.length > 0) {
        const totalMin = salaries.reduce((sum, job) => sum + (job.salary.min || 0), 0);
        const totalMax = salaries.reduce((sum, job) => sum + (job.salary.max || 0), 0);
        
        salaryStats.averageMin = Math.round(totalMin / salaries.length);
        salaryStats.averageMax = Math.round(totalMax / salaries.length);
        
        // Currency distribution
        salaries.forEach(job => {
            const currency = job.salary.currency || 'EUR';
            salaryStats.currencyDistribution[currency] = (salaryStats.currencyDistribution[currency] || 0) + 1;
        });
    }
    
    // Success rate
    const successRate = stats.totalRequests > 0 ? ((stats.successfulRequests / stats.totalRequests) * 100).toFixed(1) : 0;
    
    // Generate report sections
    let report = `=== PROFESIA.SK CRAWLING SUMMARY REPORT ===
Generated: ${endTime.toISOString()}
Duration: ${duration} seconds

OVERALL STATISTICS:
Total jobs scraped: ${totalJobs}
Total requests made: ${stats.totalRequests}
Successful requests: ${stats.successfulRequests}
Failed requests: ${stats.failedRequests}
Success rate: ${successRate}%
Duplicate jobs found: ${stats.duplicateJobs}
Invalid jobs skipped: ${stats.invalidJobs}

`;

    // Only add sections that have data
    if (topLocations.length > 0) {
        report += `TOP LOCATIONS:
${topLocations.map(loc => `${loc.location}: ${loc.count} jobs (${loc.percentage}%)`).join('\n')}

`;
    }

    if (Object.keys(employmentTypeCounts).length > 0) {
        report += `EMPLOYMENT TYPE DISTRIBUTION:
${Object.entries(employmentTypeCounts)
    .sort(([,a], [,b]) => b - a)
    .map(([type, count]) => `${type}: ${count} jobs (${((count / totalJobs) * 100).toFixed(1)}%)`)
    .join('\n')}

`;
    }

    if (Object.keys(seniorityCounts).length > 0) {
        report += `SENIORITY DISTRIBUTION:
${Object.entries(seniorityCounts)
    .sort(([,a], [,b]) => b - a)
    .map(([level, count]) => `${level}: ${count} jobs (${((count / totalJobs) * 100).toFixed(1)}%)`)
    .join('\n')}

`;
    }

    if (salaryStats.totalWithSalary > 0) {
        report += `SALARY STATISTICS:
Jobs with salary info: ${salaryStats.totalWithSalary} (${((salaryStats.totalWithSalary / totalJobs) * 100).toFixed(1)}%)
Average salary range: ${salaryStats.averageMin} - ${salaryStats.averageMax} EUR
Currency distribution: ${Object.entries(salaryStats.currencyDistribution)
    .map(([currency, count]) => `${currency}: ${count}`)
    .join(', ')}

`;
    }

    if (topSkills.length > 0) {
        report += `TOP SKILLS:
${topSkills.map(skill => `${skill.skill}: ${skill.count} jobs (${skill.percentage}%)`).join('\n')}

`;
    }

    if (topTags.length > 0) {
        report += `TOP TAGS:
${topTags.map(tag => `${tag.tag}: ${tag.count} jobs (${tag.percentage}%)`).join('\n')}

`;
    }

    report += `OUTPUT FILES:
- Apify Dataset (cloud storage): ${totalJobs} jobs stored
- ./output/jobs.json (${totalJobs} jobs)
- ./output/jobs.csv (${totalJobs} jobs)

CRAWLING COMPLETED SUCCESSFULLY!
`;
    
    // Write report to file
    const reportPath = join('./output', 'crawling-report.txt');
    await writeFile(reportPath, report);
    
    // Log to console (only once)
    console.log(report);
    
    return report;
}
