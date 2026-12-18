import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'benevolat',
  templateUrl: './benevolat.component.html'
})
export class BenevolatComponent {
  // Objet simple pour stocker les données du formulaire
  contact = {
    full_name: '',
    email: '',
    phone: '',
    interest_area: 'terrain',
    message: ''
  };

  constructor(private http: HttpClient) {}

  submitForm() {
    // Vérification basique
    if (!this.contact.full_name || !this.contact.email) {
      alert("Veuillez remplir au moins votre nom et votre email.");
      return;
    }

    this.http.post(`${environment.apiUrl}/api/benevole/subscribe`, this.contact)
      .subscribe({
        next: (res: any) => {
          alert("C'est envoyé ! L'équipe vous recontactera prochainement.");
          // Réinitialisation du formulaire
          this.contact = { full_name: '', email: '', phone: '', interest_area: 'terrain', message: '' };
        },
        error: (err) => alert("Une erreur est survenue, veuillez réessayer.")
      });
  }
}