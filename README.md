# Profesia.sk Job Crawler

A web scraper built with Apify that extracts job posting data from Profesia.sk.

## Features

- **Complete Data Extraction**: Extracts all essential job fields including title, company, salary, skills, and more
- **Apify Dataset Integration**: Stores data in cloud storage using Apify's dataset system
- **Rate Limiting**: Respectful crawling with configurable delays and concurrency limits
- **Data Validation**: Ensures data quality and removes invalid records
- **Deduplication**: Prevents duplicate job entries using stable job IDs
- **Multiple Output Formats**: Exports data to both JSON and CSV formats
- **Comprehensive Logging**: Tracks progress, errors, and statistics
- **Summary Reports**: Generates detailed reports after crawling completion
- **Language Skills Extraction**: Captures language requirements and proficiency levels
- **Experience Requirements**: Extracts years of experience needed for positions

## Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn package manager

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd crawler-example
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Basic Usage

Start the crawler with default settings:
```bash
npm start
```

### Configuration via Environment Variables

You can customize the crawler behavior using environment variables:

```bash
# Set custom start URL
START_URL=https://www.profesia.sk/praca

# Control concurrency (default: 3)
CONCURRENCY=5

# Limit maximum pages to crawl (default: 100)
MAX_PAGES=50

# Set delay between requests in milliseconds (default: 2000)
RATE_LIMIT_DELAY=3000

# Set maximum retry attempts (default: 3)
MAX_REQUEST_RETRIES=5
```

### Example with Custom Configuration

```bash
START_URL=https://www.profesia.sk/praca CONCURRENCY=2 MAX_PAGES=25 npm start
```

## Output

The crawler generates the following outputs:

### Cloud Storage
- **Apify Dataset**: Data stored in cloud storage for easy access and integration

### Local Files (in `./output/` directory)
- **`jobs.json`**: Complete job data in JSON format
- **`jobs.csv`**: Same data in CSV format for spreadsheet analysis
- **`crawling-report.txt`**: Detailed summary report with statistics

### Data Fields Extracted

- `jobId`: Unique identifier for the job
- `jobTitle`: Job title/position
- `companyName`: Company name
- `salary`: Salary information (min/max/currency/period)
- `employmentType`: Full-time, part-time, etc.
- `seniority`: Experience level required
- `tags`: Job tags/categories
- `skills`: Required skills
- `postedAt`: When the job was posted (ISO format)
- `jobUrl`: Direct link to the job posting
- `description`: Job description (clean text)
- `languageSkills`: Language requirements and proficiency levels
- `yearsOfExperience`: Years of experience required for the position

## Rate Limiting & Politeness

The crawler implements several measures to be respectful to Profesia.sk:

- **Configurable Delays**: 2-3 second delays between requests by default
- **Concurrency Control**: Limits simultaneous requests (default: 3)
- **Retry Logic**: Automatically retries failed requests with exponential backoff
- **Robots.txt Compliance**: Respects the website's robots.txt file
- **Random Delays**: Adds random variations to avoid detection patterns

## Error Handling

- **Graceful Failures**: Continues crawling even if individual jobs fail
- **Comprehensive Logging**: Tracks all errors and provides detailed logs
- **Data Validation**: Skips invalid or incomplete job records
- **Retry Mechanism**: Automatically retries failed requests

## Project Structure

```
crawler-example/
├── src/
│   ├── main.js                 # Main crawler orchestrator
│   ├── adapters/
│   │   └── profesia.js        # Profesia.sk specific parsing logic
│   ├── utils/
│   │   ├── validator.js       # Data validation utilities
│   │   ├── salaryParser.js    # Salary parsing logic
│   │   ├── dateParser.js      # Date parsing utilities
│   │   └── reportGenerator.js # Summary report generation
│   └── tests/
│       └── parsers.test.js    # Parser tests (bonus feature)
├── output/                     # Sample data (included in repo)
│   ├── jobs.json              # 35 job records in JSON format
│   ├── jobs.csv               # Same data in CSV format
│   └── crawling-report.txt    # Detailed statistics and summary
├── package.json               # Project configuration
├── README.md                  # This documentation
└── .gitignore                 # Git ignore rules
```

## Legal & Ethical Considerations

### robots.txt Compliance

This crawler respects Profesia.sk's robots.txt file and follows their crawling guidelines:
- Only accesses publicly available job listings
- Implements respectful rate limiting (2-3 second delays)
- Uses appropriate User-Agent headers
- Does not overload the server with requests

### Terms of Service (ToS)

- **Public Data Only**: Only scrapes publicly accessible job postings
- **No Authentication**: Does not attempt to access protected or login-required content
- **Respectful Crawling**: Implements delays and concurrency limits to avoid server overload
- **Educational Purpose**: This crawler is designed for educational and demonstration purposes
- **User Responsibility**: Users are responsible for ensuring compliance with applicable laws and website terms of service

### Legal Disclaimer

This software is provided for educational purposes only. Users are responsible for:
- Ensuring compliance with Profesia.sk's Terms of Service
- Following applicable data protection laws (GDPR, etc.)
- Respecting intellectual property rights
- Using the data responsibly and ethically

**The authors are not responsible for any misuse of this software.**

## Troubleshooting

### Common Issues

1. **"Page load timeout"**: The website might be slow. Try increasing `RATE_LIMIT_DELAY`
2. **"Too many requests"**: Reduce `CONCURRENCY` or increase `RATE_LIMIT_DELAY`
3. **"No jobs found"**: Check if the website structure has changed
4. **"File is locked"**: The CSV file might be open in Excel. Close it and try again
5. **"Invalid job data"**: Some job pages might have incomplete data and will be skipped

### Debug Mode

For detailed logging, you can modify the crawler to include more verbose output. The crawler already provides comprehensive logging of all operations.

### Sample Data

The repository includes sample data from a successful crawl:
- `output/jobs.json` - 35 job records in JSON format
- `output/jobs.csv` - Same data in CSV format
- `output/crawling-report.txt` - Detailed statistics and summary

## Apify Dataset Integration

This crawler is designed to work with Apify's platform and includes dataset integration:

- **Real-time Storage**: Data is pushed to Apify Dataset as it's extracted
- **Cloud Access**: Data is accessible through Apify's web interface and APIs
- **Local Backup**: Data is also exported to local files for offline access
- **Scalable**: Ready for deployment on Apify's infrastructure

When deployed to Apify, the dataset will be accessible at:
- Apify Console: `https://console.apify.com/actors/[YOUR-ACTOR-ID]/runs/[RUN-ID]/dataset`
- Direct API: `https://api.apify.com/v2/datasets/[DATASET-ID]/items`

## Contributing

This is a technical assignment project. For improvements or bug fixes, please follow standard development practices:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC License - see package.json for details.

## Disclaimer

This crawler is for educational and demonstration purposes. Users are responsible for ensuring compliance with applicable laws and website terms of service. The authors are not responsible for any misuse of this software.

