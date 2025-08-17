import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class NewsletterService {
  private readonly apiUrl = environment.apiUrl;
  private readonly endpoint = environment.endpoints.newsletter;

  constructor(private http: HttpClient) {}

  suscribirse(email: string) {
    const url = `${this.apiUrl}${this.endpoint}/subscribirse`;
    return this.http.post(url, email, { responseType: 'text' });
  }
  
  desuscribirse(email: string) {
    const url = `${this.apiUrl}${this.endpoint}/desuscribirse`;
    return this.http.post(url, email, { responseType: 'text' });
  }

  enviarATodos(mensaje: string) {
    const url = `${this.apiUrl}${this.endpoint}`;
    return this.http.post(url, mensaje, { responseType: 'text' });
  }
}
