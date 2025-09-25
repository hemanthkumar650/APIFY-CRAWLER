import { SalaryParser } from '../utils/salaryParser.js';
import { DateParser } from '../utils/dateParser.js';

// Simple test runner
function runTests() {
    console.log('Running parser tests...\n');
    
    const salaryParser = new SalaryParser();
    const dateParser = new DateParser();
    
    let passed = 0;
    let failed = 0;
    
    function test(name, testFn) {
        try {
            const result = testFn();
            if (result) {
                console.log(`PASS: ${name}`);
                passed++;
            } else {
                console.log(`FAIL: ${name}`);
                failed++;
            }
        } catch (error) {
            console.log(`FAIL: ${name} - Error: ${error.message}`);
            failed++;
        }
    }
    
    // Salary parsing tests
    console.log('Testing salary parsing...');
    
    test('Parse simple salary range', () => {
        const result = salaryParser.parseSalary('€1,200 - 2,500/month');
        return result && result.min === 1200 && result.max === 2500 && result.currency === 'EUR' && result.period === 'month';
    });
    
    test('Parse single salary', () => {
        const result = salaryParser.parseSalary('€1,500/month');
        return result && result.min === 1500 && result.max === 1500 && result.currency === 'EUR';
    });
    
    test('Parse salary with "od" (from)', () => {
        const result = salaryParser.parseSalary('od 1200€');
        return result && result.min === 1200 && result.max === null && result.currency === 'EUR';
    });
    
    test('Parse salary with "do" (to)', () => {
        const result = salaryParser.parseSalary('do 3000€');
        return result && result.min === null && result.max === 3000 && result.currency === 'EUR';
    });
    
    test('Parse yearly salary', () => {
        const result = salaryParser.parseSalary('€50,000/year');
        return result && result.min === 50000 && result.max === 50000 && result.period === 'year';
    });
    
    test('Handle empty salary', () => {
        const result = salaryParser.parseSalary('');
        return result === null;
    });
    
    test('Handle "dohoda" (negotiable)', () => {
        const result = salaryParser.parseSalary('dohoda');
        return result === null;
    });
    
    // Date parsing tests
    console.log('\nTesting date parsing...');
    
    test('Parse "pred 2 dňami" (2 days ago)', () => {
        const result = dateParser.parseDate('pred 2 dňami');
        return result && typeof result === 'string' && result.includes('T');
    });
    
    test('Parse "pred 1 dňom" (1 day ago)', () => {
        const result = dateParser.parseDate('pred 1 dňom');
        return result && typeof result === 'string' && result.includes('T');
    });
    
    test('Parse "včera" (yesterday)', () => {
        const result = dateParser.parseDate('včera');
        return result && typeof result === 'string' && result.includes('T');
    });
    
    test('Parse "dnes" (today)', () => {
        const result = dateParser.parseDate('dnes');
        return result && typeof result === 'string' && result.includes('T');
    });
    
    test('Parse "2 days ago"', () => {
        const result = dateParser.parseDate('2 days ago');
        return result && typeof result === 'string' && result.includes('T');
    });
    
    test('Parse DD.MM.YYYY format', () => {
        const result = dateParser.parseDate('15.01.2024');
        return result && typeof result === 'string' && result.includes('T');
    });
    
    test('Parse YYYY-MM-DD format', () => {
        const result = dateParser.parseDate('2024-01-15');
        return result && typeof result === 'string' && result.includes('T');
    });
    
    test('Handle empty date', () => {
        const result = dateParser.parseDate('');
        return result === null;
    });
    
    test('Handle invalid date', () => {
        const result = dateParser.parseDate('invalid date');
        return result === null;
    });
    
    // Summary
    console.log(`\nTest Results:`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
    
    if (failed === 0) {
        console.log('\nAll tests passed!');
        return true;
    } else {
        console.log('\nSome tests failed. Please check the implementation.');
        return false;
    }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    runTests();
}

export { runTests };

