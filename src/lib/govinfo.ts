import axios from 'axios';
import govinfoStub from '../../data/stubs/govinfo.json';

export interface GovInfoDocument {
  title: string;
  date: string;
  collection: string; // CREC, CHRG, CRPT, etc.
  url: string;
  summary?: string;
}

export interface GovInfoSearchResult {
  results: GovInfoDocument[];
  meta: {
    total: number;
    source: string;
    lastUpdated: string;
  };
}

const GOVINFO_API_BASE = 'https://api.govinfo.gov';

export class GovInfoService {
  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  async searchDocuments(query: string, collections: string[] = ['CREC', 'CHRG', 'CRPT'], limit: number = 5): Promise<GovInfoSearchResult> {
    // If no API key, return stub data
    if (!this.apiKey) {
      console.log('No GovInfo API key provided, using stub data');
      return this.filterStubData(query, collections, limit);
    }

    try {
      // GovInfo API requires POST with JSON body
      const response = await axios.post(`${GOVINFO_API_BASE}/search`, {
        query: query,
        pageSize: limit,
        collection: collections.join(','),
        sortBy: 'relevancy'
      }, {
        params: {
          'api_key': this.apiKey
        },
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      return this.formatApiResponse(response.data);
    } catch (error) {
      console.error('GovInfo API error, falling back to stub data:', error);
      return this.filterStubData(query, collections, limit);
    }
  }

  async searchByCommittee(committeeName: string): Promise<GovInfoSearchResult> {
    const query = `committee:"${committeeName}"`;
    return this.searchDocuments(query, ['CHRG', 'CRPT']); // Hearings and Committee Reports
  }

  async searchBySubject(subject: string): Promise<GovInfoSearchResult> {
    // Search Congressional Record and hearings for the subject
    return this.searchDocuments(subject, ['CREC', 'CHRG']);
  }

  async getRelevantDocumentsForAI(toolDescription: string, committees: string[] = []): Promise<GovInfoSearchResult> {
    // Build search query for AI-related documents
    const aiTerms = ['artificial intelligence', 'AI technology', 'machine learning', 'algorithmic', 'automation'];
    const searchQuery = aiTerms.join(' OR ');

    // If committees are provided, search specifically within those committees
    if (committees.length > 0) {
      const committeeResults = await Promise.all(
        committees.map(committee => this.searchByCommittee(committee))
      );
      
      // Combine results from all committees
      const allResults = committeeResults.flatMap(result => result.results);
      const uniqueResults = this.deduplicateResults(allResults);
      
      return {
        results: uniqueResults.slice(0, 5),
        meta: {
          total: uniqueResults.length,
          source: committeeResults[0]?.meta.source || 'stub_data',
          lastUpdated: new Date().toISOString().split('T')[0]
        }
      };
    }

    return this.searchDocuments(searchQuery);
  }

  private filterStubData(query: string, collections: string[], limit: number): GovInfoSearchResult {
    const queryTerms = query.toLowerCase().split(/\s+|\bor\b/i).filter(term => term.length > 2);
    
    let filteredResults = govinfoStub.results;

    // Filter by collection if specified
    if (collections.length > 0) {
      filteredResults = filteredResults.filter(doc => 
        collections.includes(doc.collection)
      );
    }

    // Filter based on query terms if provided
    if (query && query.trim()) {
      filteredResults = filteredResults.filter(doc => {
        const searchText = `${doc.title} ${doc.summary || ''}`.toLowerCase();
        return queryTerms.some(term => searchText.includes(term));
      });
    }

    // Limit results
    filteredResults = filteredResults.slice(0, limit);

    return {
      results: filteredResults,
      meta: {
        ...govinfoStub.meta,
        total: filteredResults.length
      }
    };
  }

  private formatApiResponse(apiData: any): GovInfoSearchResult {
    try {
      const packages = apiData.packages || [];
      
      const results: GovInfoDocument[] = packages.map((pkg: any) => ({
        title: pkg.title || 'No title available',
        date: pkg.dateIssued || pkg.lastModified || 'Date unknown',
        collection: pkg.collectionCode || 'Unknown',
        url: pkg.packageLink || `https://www.govinfo.gov/content/pkg/${pkg.packageId}`,
        summary: pkg.summary || undefined
      }));

      return {
        results,
        meta: {
          total: results.length,
          source: 'govinfo_api',
          lastUpdated: new Date().toISOString().split('T')[0]
        }
      };
    } catch (error) {
      console.error('Error formatting GovInfo API response:', error);
      throw new Error('Failed to format GovInfo API response');
    }
  }

  private deduplicateResults(results: GovInfoDocument[]): GovInfoDocument[] {
    const seen = new Set<string>();
    return results.filter(doc => {
      const key = `${doc.title}-${doc.date}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // Helper method to extract committee names from Congress search results
  extractCommittees(congressResults: any[]): string[] {
    const committees = new Set<string>();
    
    congressResults.forEach(bill => {
      if (bill.committees) {
        bill.committees.forEach((committee: string) => {
          // Clean up committee names for search
          const cleanName = committee
            .replace(/^(House|Senate) Committee on /, '')
            .replace(/^Committee on /, '');
          committees.add(cleanName);
        });
      }
    });

    return Array.from(committees);
  }
}

// Default export for easy use
export default GovInfoService;
