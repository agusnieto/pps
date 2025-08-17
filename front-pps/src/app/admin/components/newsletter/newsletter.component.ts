import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewsletterService } from '../../../core/services/newsletter.service';

@Component({
  selector: 'app-admin-newsletter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './newsletter.component.html',
  styleUrl: './newsletter.component.css'
})
export class AdminNewsletterComponent {
  mensaje: string = '';
  enviando: boolean = false;
  showSuccessModal: boolean = false;

  constructor(private newsletterService: NewsletterService) {}

  enviarNewsletter() {
    if (this.mensaje.trim()) {
      this.enviando = true;
      
      this.newsletterService.enviarATodos(this.mensaje).subscribe({
        next: () => {
          this.showSuccessModal = true;
          this.mensaje = '';
          this.enviando = false;
        },
        error: () => {
          alert('Error enviando newsletter');
          this.enviando = false;
        }
      });
    }
  }

  cerrarSuccessModal() {
    this.showSuccessModal = false;
  }
}