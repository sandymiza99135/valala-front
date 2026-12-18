import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface ContactMessage {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  message: string;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private apiUrl = `${environment.apiUrl}/api/contact`;

  constructor(private http: HttpClient) {}

  sendContactMessage(data: ContactMessage): Observable<ContactResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<ContactResponse>( `${this.apiUrl}/add`, data, { headers });
  }

  // Récupérer tous les messages (admin)
  getAllMessages(): Observable<ContactResponse> {
    return this.http.get<ContactResponse>(`${this.apiUrl}/all`);
  }

  // Marquer comme lu
  markAsRead(id: number): Observable<ContactResponse> {
    return this.http.put<ContactResponse>(`${this.apiUrl}/${id}/read`, {});
  }

  // Supprimer un message
  deleteMessage(id: number): Observable<ContactResponse> {
    return this.http.delete<ContactResponse>(`${this.apiUrl}/${id}`);
  }
}