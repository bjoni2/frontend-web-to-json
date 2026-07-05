import { Component, signal, inject, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, KeyValuePipe } from '@angular/common';
import { ApiService, PageData, AnalysisResult } from './services/api.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, CommonModule, KeyValuePipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private apiService = inject(ApiService);
  
  url = signal('');
  isLoading = signal(false);
  isCreatingApi = signal(false);
  error = signal<string | null>(null);
  pageData = signal<PageData | null>(null);
  analysis = signal<AnalysisResult | null>(null);
  activeTab = signal<'json' | 'analysis' | 'preview'>('json');
  apiEndpoint = signal<string | null>(null);

  jsonOutput = computed(() => {
    const data = this.pageData();
    return data ? JSON.stringify(data, null, 2) : '';
  });

  async convertAndAnalyze() {
    const urlValue = this.url().trim();
    
    if (!urlValue) {
      this.error.set('Please enter a URL');
      return;
    }

    // Add protocol if missing
    let finalUrl = urlValue;
    if (!urlValue.startsWith('http://') && !urlValue.startsWith('https://')) {
      finalUrl = 'https://' + urlValue;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.pageData.set(null);
    this.analysis.set(null);
    this.apiEndpoint.set(null);

    this.apiService.convertAndAnalyze(finalUrl).subscribe({
      next: (response) => {
        if (response.success) {
          this.pageData.set(response.data);
          this.analysis.set(response.analysis);
        } else {
          this.error.set(response.error || 'Unknown error occurred');
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('API Error:', err);
        this.error.set(err.error?.error || 'Failed to connect to the API. Make sure the backend is running.');
        this.isLoading.set(false);
      }
    });
  }

  setActiveTab(tab: 'json' | 'analysis' | 'preview') {
    this.activeTab.set(tab);
  }

  copyToClipboard() {
    navigator.clipboard.writeText(this.jsonOutput());
  }

  copyApiEndpoint() {
    const endpoint = this.apiEndpoint();
    if (endpoint) {
      navigator.clipboard.writeText(endpoint);
    }
  }

  downloadJson() {
    const data = this.pageData();
    if (!data) return;
    
    const blob = new Blob([this.jsonOutput()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${new URL(data.url).hostname}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async createApi() {
    const data = this.pageData();
    if (!data) return;

    this.isCreatingApi.set(true);
    this.apiService.createApiEndpoint(data).subscribe({
      next: (response) => {
        if (response.success && response.endpoint) {
          this.apiEndpoint.set(response.endpoint);
        } else {
          this.error.set(response.error || 'Failed to create API endpoint');
        }
        this.isCreatingApi.set(false);
      },
      error: (err) => {
        console.error('API Error:', err);
        this.error.set(err.error?.error || 'Failed to create API endpoint');
        this.isCreatingApi.set(false);
      }
    });
  }

  getCategoryLabel(key: string): string {
    const labels: Record<string, string> = {
      structureScore: 'Structure',
      contentScore: 'Content',
      seoScore: 'SEO',
      accessibilityScore: 'Accessibility',
      dataRichnessScore: 'Data Richness',
      structure: 'Structure',
      content: 'Content',
      seo: 'SEO',
      accessibility: 'Accessibility',
      dataRichness: 'Data Richness'
    };
    return labels[key] || key;
  }

  getCategoryColor(score: number): string {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  }

  getScoreBorderColor(score: number): string {
    if (score >= 80) return 'border-green-500';
    if (score >= 60) return 'border-yellow-500';
    if (score >= 40) return 'border-orange-500';
    return 'border-red-500';
  }

  getScoreTextColor(score: number): string {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  }

  getHeadingBadgeColor(level: number): string {
    const colors: Record<number, string> = {
      1: 'bg-orange-100 text-orange-800',
      2: 'bg-blue-100 text-blue-800',
      3: 'bg-green-100 text-green-800',
      4: 'bg-purple-100 text-purple-800',
      5: 'bg-pink-100 text-pink-800',
      6: 'bg-gray-100 text-gray-800'
    };
    return colors[level] || 'bg-gray-100 text-gray-800';
  }

  getExternalLinksCount(): number {
    const data = this.pageData();
    if (!data || !data.links) return 0;
    return data.links.filter(l => l.isExternal).length;
  }

  // Handle AI response items that might be objects or strings
  getInsightText(item: any): string {
    if (!item) return '';
    if (typeof item === 'string') return item;
    if (typeof item === 'object') {
      // Try common properties that AI might return
      if (item.text) return item.text;
      if (item.message) return item.message;
      if (item.description) return item.description;
      if (item.content) return item.content;
      if (item.insight) return item.insight;
      if (item.recommendation) return item.recommendation;
      // Fallback: stringify the object nicely
      return JSON.stringify(item);
    }
    return String(item);
  }
}

