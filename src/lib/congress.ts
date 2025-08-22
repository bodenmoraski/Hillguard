import axios from 'axios';
import congressStub from '../../data/stubs/congress.json';

export interface CongressBill {
  billId: string;
  title: string;
  summary: string;
  subjects: string[];
  committees: string[];
  url: string;
}

export interface CongressSearchResult {
  results: CongressBill[];
  meta: {
    total: number;
    source: string;
    lastUpdated: string;
  };
}

const CONGRESS_API_BASE = 'https://api.congress.gov/v3';

export class CongressService {
  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  async searchBills(query: string, limit: number = 5): Promise<CongressSearchResult> {
    // If no API key, return stub data
    if (!this.apiKey) {
      console.log('No Congress API key provided, using stub data');
      return this.filterStubData(query, limit);
    }

    try {
      const response = await axios.get(`${CONGRESS_API_BASE}/bill`, {
        params: {
          'api_key': this.apiKey,
          'format': 'json',
          'limit': limit,
          'sort': 'updateDate+desc',
        },
        timeout: 10000
      });

      return this.formatApiResponse(response.data);
    } catch (error) {
      console.error('Congress API error, falling back to stub data:', error);
      return this.filterStubData(query, limit);
    }
  }

  async searchByKeywords(keywords: string[]): Promise<CongressSearchResult> {
    const query = keywords.join(' OR ');
    return this.searchBills(query);
  }

  private filterStubData(query: string, limit: number): CongressSearchResult {
    const queryTerms = query.toLowerCase().split(/\s+/);
    
    let filteredResults = congressStub.results;

    // Filter based on query terms if provided
    if (query && query.trim()) {
      filteredResults = congressStub.results.filter(bill => {
        const searchText = `${bill.title} ${bill.summary} ${bill.subjects.join(' ')}`.toLowerCase();
        return queryTerms.some(term => searchText.includes(term));
      });
    }

    // Limit results
    filteredResults = filteredResults.slice(0, limit);

    return {
      results: filteredResults,
      meta: {
        ...congressStub.meta,
        total: filteredResults.length
      }
    };
  }

  private formatApiResponse(apiData: any): CongressSearchResult {
    try {
      const bills = apiData.bills || [];
      
      const results: CongressBill[] = bills.map((bill: any) => ({
        billId: bill.number ? `${bill.type.toLowerCase()}${bill.number}-${bill.congress}` : 'unknown',
        title: bill.title || 'No title available',
        summary: bill.summary?.text || 'No summary available',
        subjects: bill.subjects?.legislativeSubjects?.map((s: any) => s.name) || [],
        committees: bill.committees?.map((c: any) => c.name) || [],
        url: bill.url || `https://www.congress.gov/bill/${bill.congress}th-congress/${bill.type.toLowerCase()}-bill/${bill.number}`
      }));

      return {
        results,
        meta: {
          total: results.length,
          source: 'congress_api',
          lastUpdated: new Date().toISOString().split('T')[0]
        }
      };
    } catch (error) {
      console.error('Error formatting Congress API response:', error);
      throw new Error('Failed to format Congress API response');
    }
  }

  async getRelevantBillsForAI(toolDescription: string): Promise<CongressSearchResult> {
    // Extract AI-related keywords from the tool description
    const aiKeywords = this.extractAIKeywords(toolDescription);
    
    // Search for bills related to AI, technology, and identified keywords
    const searchTerms = ['artificial intelligence', 'AI', 'technology', ...aiKeywords];
    
    return this.searchByKeywords(searchTerms);
  }

  private extractAIKeywords(description: string): string[] {
    const keywords: string[] = [];
    const text = description.toLowerCase();

    // Technology-related terms
    if (text.includes('machine learning') || text.includes('ml')) keywords.push('machine learning');
    if (text.includes('natural language') || text.includes('nlp')) keywords.push('natural language processing');
    if (text.includes('computer vision')) keywords.push('computer vision');
    if (text.includes('automation')) keywords.push('automation');
    if (text.includes('algorithm')) keywords.push('algorithmic');
    if (text.includes('data')) keywords.push('data science');
    if (text.includes('neural network')) keywords.push('neural network');
    if (text.includes('deep learning')) keywords.push('deep learning');

    // Application domains
    if (text.includes('healthcare') || text.includes('medical')) keywords.push('healthcare');
    if (text.includes('finance') || text.includes('financial')) keywords.push('financial services');
    if (text.includes('security') || text.includes('cybersecurity')) keywords.push('cybersecurity');
    if (text.includes('education')) keywords.push('education');
    if (text.includes('transportation')) keywords.push('transportation');
    if (text.includes('defense') || text.includes('military')) keywords.push('defense');

    // Governance terms
    if (text.includes('privacy')) keywords.push('privacy');
    if (text.includes('bias') || text.includes('fairness')) keywords.push('civil rights');
    if (text.includes('procurement')) keywords.push('government operations');
    if (text.includes('oversight')) keywords.push('oversight');

    return keywords;
  }
}

// Default export for easy use
export default CongressService;
