import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { DiseaseService } from './disease.service';
import { HttpClientModule } from '@angular/common/http';
import { MatListModule } from '@angular/material/list';
import {MatCardModule} from '@angular/material/card'
import {MatInputModule} from '@angular/material/input'
import {MatProgressBarModule} from '@angular/material/progress-bar'
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { HighlighterPipe } from './highlighter.pipe';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatListModule, MatCardModule, MatInputModule, MatProgressBarModule, HighlighterPipe],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  searchQuery = signal('');
  filteredDiseases = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const all = this.diseaseService.diseases();
    if (!query) return [];
    return all.filter(
      (d) =>
        d.name.toLowerCase().includes(query) ||
        d.code.toLowerCase().includes(query)
    );
  });

  constructor(public diseaseService: DiseaseService, private sanitizer: DomSanitizer) {
    this.diseaseService.fetchDiseases();
  }

  onInputChange(event: any) {
    this.searchQuery.set(event?.target?.value);
  }

  highlightMatch(text: string): SafeHtml {
    const query = this.searchQuery().trim();
    if (!query) return text;

    // Escape RegExp special characters
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedQuery, 'gi');

    const highlighted = text.replace(
      regex,
      (match) => `<span class="hl">${match}</span>`
    );

    return this.sanitizer.bypassSecurityTrustHtml(highlighted);
  }
}
