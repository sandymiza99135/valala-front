import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root' // Le service est disponible dans toute l'application
})
export class DonService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Récupère la liste des produits avec filtres
   */
  getAllDon(page: number = 1, limit: number = 10, search: string ="", status: string = ""): Observable<any> {
    let params = new HttpParams()
    .set('page', page.toString())
    .set('limit',limit )
      if (search) {
        params = params.set('search', search);
      }
      if (status) {
        params = params.set('status', status);
      }
    return this.http.get<any>(`${this.apiUrl}/api/don/all`,{ params });
  }

  createpaymentStripe(productData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/don/stripe/pay`, productData);
  }
  createpaymentPaypal(productData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/don/paypal/pay`, productData);
  }
  createMaterialDonation(productData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/don/material`, productData);
  }
  checkPaypalPaymentStatus(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/don/check/paypal/status/${id}`);
  }
  checkPaypalPaymentStripeStatus(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/don/check/stripe/status?paymentIntentId=${id}`);
  }
  checkPaymentStatus(trx_ref: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/don/check/status/${trx_ref}`);
  }

  getDonById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/api/don/${id}`);
  }
  getAllMaterialDon(page: number, limit: number, status: string = ''): Observable<any> {
    return this.http.get(`${this.apiUrl}/api/don/material/all?page=${page}&limit=${limit}&status=${status}`);
  }

  updateStatus(id: number, status: string): Observable<any> {
    // Appel vers l'API PATCH que nous avons créé précédemment
    return this.http.patch(`${this.apiUrl}/api/don/${id}/status`, { status });
  }
}