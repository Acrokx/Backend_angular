import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MetricsService {
  private metricsEndpoint = 'http://localhost:8000/api/metrics'; // Laravel API

  constructor(private http: HttpClient) {
    this.setupPerformanceObserver();
    this.setupErrorTracking();
  }

  private setupPerformanceObserver() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.entryType === 'navigation') {
            this.trackPageLoad(entry as PerformanceNavigationTiming);
          }
        });
      });
      observer.observe({ entryTypes: ['navigation'] });
    }
  }

  private setupErrorTracking() {
    window.addEventListener('error', (event) => {
      this.trackError({
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error?.stack
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.trackError({
        message: 'Unhandled Promise Rejection',
        error: event.reason,
        stack: event.reason?.stack
      });
    });
  }

  trackPageLoad(timing: PerformanceNavigationTiming) {
    const metrics = {
      type: 'page_load',
      url: window.location.href,
      loadTime: timing.loadEventEnd - timing.startTime,
      domContentLoaded: timing.domContentLoadedEventEnd - timing.startTime,
      firstPaint: this.getFirstPaint(),
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width}x${screen.height}`
    };
    this.sendMetrics(metrics);
  }

  trackError(error: any) {
    const errorMetric = {
      type: 'error',
      message: error.message,
      filename: error.filename,
      lineno: error.lineno,
      colno: error.colno,
      stack: error.stack,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      viewport: `${window.innerWidth}x${window.innerHeight}`
    };
    this.sendMetrics(errorMetric);
  }

  trackUserAction(action: string, data?: any) {
    const metric = {
      type: 'user_action',
      action,
      data,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      sessionId: this.getSessionId()
    };
    this.sendMetrics(metric);
  }

  trackApiCall(endpoint: string, method: string, duration: number, status: number) {
    const metric = {
      type: 'api_call',
      endpoint,
      method,
      duration,
      status,
      timestamp: new Date().toISOString()
    };
    this.sendMetrics(metric);
  }

  private getFirstPaint(): number | null {
    const paintEntries = performance.getEntriesByType('paint');
    const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
    return firstPaint ? firstPaint.startTime : null;
  }

  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) {
      sessionId = Date.now().toString(36) + Math.random().toString(36).substr(2);
      sessionStorage.setItem('sessionId', sessionId);
    }
    return sessionId;
  }

  private sendMetrics(metrics: any) {
    // Enviar de forma asíncrona sin bloquear la UI
    setTimeout(() => {
      this.http.post(this.metricsEndpoint, metrics).subscribe({
        error: (err) => console.warn('Failed to send metrics:', err)
      });
    }, 0);
  }

  // Método público para enviar métricas personalizadas
  sendCustomMetric(type: string, data: any) {
    const metric = {
      type,
      ...data,
      timestamp: new Date().toISOString()
    };
    this.sendMetrics(metric);
  }
}
