import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { 
  ReparacionClienteForm, 
  ReparacionRequestDTO, 
  ReparacionResponse
} from '../models/reparacion-request.model';

@Injectable({
  providedIn: 'root'
})
export class ReparacionService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  crearSolicitudReparacion(formData: ReparacionClienteForm): Observable<ReparacionResponse> {
    const reparacionDTO = this.mapearFormularioADTO(formData);
    return this.http.post<ReparacionResponse>(`${this.baseUrl}/reparaciones`, reparacionDTO);
  }

  // Mapear el form SIMPLE al DTO del back
  private mapearFormularioADTO(formData: ReparacionClienteForm): ReparacionRequestDTO {
    // Generar detalles concatenando los 2 campos
    const detalles = this.generarDetallesSimple(formData);
    
    return {
      usuarioId: 2, // Usuario Invitado (hardcodeado)
      detalles: detalles,
      fechaInicio: formData.fechaInicio.toISOString(),
      fechaEntrega: null,
      precio: 0,
      trabajos: []
    };
  }

  private generarDetallesSimple(formData: ReparacionClienteForm): string {
    let template = '=== SOLICITUD DE REPARACIÓN ===\n\n';
    
    template += 'DATOS DE CONTACTO:\n';
    template += `${formData.datosContacto}\n\n`;
    
    template += 'PROBLEMA REPORTADO:\n';
    template += `${formData.problemasReportados}\n\n`;
    
    return template;
  }

  getById(id: number): Observable<any> {
  
  return this.http.get<any>(`${environment.apiUrl}${environment.endpoints.reparaciones}/${id}`, {
    withCredentials: true
  });
}
}
