import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PageMeta {
  description: string;
  keywords: string;
  author: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonical: string;
}

export interface PageData {
  url: string;
  title: string;
  meta: PageMeta;
  headings: { level: number; text: string }[];
  links: { text: string; href: string; isExternal: boolean }[];
  images: { src: string; alt: string }[];
  paragraphs: string[];
  lists: { type: string; items: string[] }[];
  tables: { headers: string[]; rows: string[][] }[];
  scripts: { src: string; type: string }[];
  styles: { href: string }[];
  forms: { action: string; method: string; inputs: { name: string; type: string }[] }[];
  structuredData: object[];
  textContent: string;
  wordCount: number;
  extractedAt: string;
}

export interface AnalysisCategories {
  structureScore: number;
  contentScore: number;
  seoScore: number;
  accessibilityScore: number;
  dataRichnessScore: number;
}

export interface AnalysisResult {
  overallScore: number;
  categories: AnalysisCategories;
  insights: string[];
  recommendations: string[];
  summary: string;
}

export interface ConvertResponse {
  success: boolean;
  data: PageData;
  error?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  analysis: AnalysisResult;
  error?: string;
}

export interface ConvertAndAnalyzeResponse {
  success: boolean;
  data: PageData;
  analysis: AnalysisResult;
  error?: string;
}

export interface CreateApiResponse {
  success: boolean;
  endpoint?: string;
  id?: string;
  expiresAt?: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = 'https://website-to-json-api.bjonimerkuri1.workers.dev';

  convert(url: string): Observable<ConvertResponse> {
    return this.http.post<ConvertResponse>(`${this.apiUrl}/api/convert`, { url });
  }

  analyze(url: string): Observable<AnalyzeResponse> {
    return this.http.post<AnalyzeResponse>(`${this.apiUrl}/api/analyze`, { url });
  }

  convertAndAnalyze(url: string): Observable<ConvertAndAnalyzeResponse> {
    return this.http.post<ConvertAndAnalyzeResponse>(`${this.apiUrl}/api/convert-and-analyze`, { url });
  }

  createApiEndpoint(data: PageData): Observable<CreateApiResponse> {
    return this.http.post<CreateApiResponse>(`${this.apiUrl}/api/create-endpoint`, { data });
  }
}
