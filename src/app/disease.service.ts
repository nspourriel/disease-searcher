
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Disease } from './disease.model';

@Injectable({
  providedIn: 'root'
})
export class DiseaseService {
  private apiUrl = 'https://raw.githubusercontent.com/NCI-CBIIT/FHH/master/data/diseases.json';

  diseases = signal<Disease[]>([]);
  error = signal<string | null>(null);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  fetchDiseases() {
    this.loading.set(true);
    this.http.get<Record<string, Omit<Disease, 'category'>[]>>(this.apiUrl).subscribe({
      next: (data) => {
        const flattened: Disease[] = [];
        for (const category in data) {
          const entries = data[category];
          entries.forEach(d => {
            flattened.push({
              ...d,
              category
            });
          });
        }
        this.diseases.set(flattened);
        this.error.set(null);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading diseases:', err);
        this.error.set('Failed to load disease data. Please try again.');
        this.loading.set(false);
        this.diseases.set([]);
      }
    });
  }
}
