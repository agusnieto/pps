// src/app/features/contacto/contacto.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewsletterService } from '../../core/services/newsletter.service';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contacto.component.html',
  styleUrl: './contacto.component.css'
})
export class ContactoComponent {
  email: string = '';
  showSuccessModal: boolean = false;
  
  constructor(private newsletterService: NewsletterService) {}

  suscribirse() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (this.email && emailRegex.test(this.email)) {
      this.newsletterService.suscribirse(this.email).subscribe({
        next: () => {
          this.showSuccessModal = true;
          this.email = '';
        },
        error: () => alert('Error en la suscripción')
      });
    } else {
      alert('Por favor ingresa un email válido');
    }
  }

  cerrarSuccessModal() {
    this.showSuccessModal = false;
  }

  isValidEmail(): boolean {
    if (!this.email) return true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.email);
  }
}
