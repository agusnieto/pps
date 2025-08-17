import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css'
})
export class FaqComponent {
  openSections: { [key: string]: boolean } = {};

  toggleSection(sectionId: string) {
    this.openSections[sectionId] = !this.openSections[sectionId];
  }

  isSectionOpen(sectionId: string): boolean {
    return !!this.openSections[sectionId];
  }
}
