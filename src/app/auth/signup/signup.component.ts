import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { NotificationService } from 'src/app/services/notification-service';
import { environment } from 'src/environments/environment';
import { Subscription } from 'rxjs';

@Component({
  selector: 'll-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent implements OnInit, OnDestroy {

  // Données du formulaire
  registerData = {
    name: '',
    email: '',
    password: '',
    passwordConfirmation: ''
  };

  // États UI
  termsAccepted: boolean = false;
  showPassword: boolean = false;
  isLoading: boolean = false;

  private subscriptions = new Subscription();

  constructor(
    private http: HttpClient,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // -----------------------------------------------
  // Indicateur de force du mot de passe
  // -----------------------------------------------
  get passwordStrength(): { score: number; label: string; class: string } {
    const pwd = this.registerData.password;
    let score = 0;

    if (pwd.length >= 8)              score++;
    if (/[A-Z]/.test(pwd))            score++;
    if (/[0-9]/.test(pwd))            score++;
    if (/[^A-Za-z0-9]/.test(pwd))     score++;

    const levels = [
      { score: 0, label: '',         class: '' },
      { score: 1, label: 'Faible',   class: 'weak' },
      { score: 2, label: 'Moyen',    class: 'fair' },
      { score: 3, label: 'Bien',     class: 'good' },
      { score: 4, label: 'Fort',     class: 'strong' },
    ];

    return levels[score] ?? levels[0];
  }

  // -----------------------------------------------
  // Soumission du formulaire
  // -----------------------------------------------
  onRegister(form: NgForm): void {
    // 1. Validation Angular Forms
    if (form.invalid) {
      form.form.markAllAsTouched();
      return;
    }

    // 2. Correspondance des mots de passe
    if (this.registerData.password !== this.registerData.passwordConfirmation) {
      this.notificationService.error('Attention', 'Les mots de passe ne correspondent pas.');
      return;
    }

    // 3. CGU obligatoires
    if (!this.termsAccepted) {
      this.notificationService.error('Attention', 'Vous devez accepter les Conditions Générales.');
      return;
    }

    this.isLoading = true;

    const body = {
      name:     this.registerData.name,
      email:    this.registerData.email,
      password: this.registerData.password
    };

    this.subscriptions.add(
      this.http.post<any>(`${environment.apiUrl}/api/auth/register`, body).subscribe({
        next: (res) => {
          this.isLoading = false;

          if (res.status !== '200') {
            this.notificationService.error('Attention', res.message);
          } else {
            this.notificationService.success('Compte créé !', res.message);
            // Redirection vers le login avec un message de confirmation
            this.router.navigate(['/auth/login'], {
              queryParams: { registered: 'true' }
            });
          }
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Erreur inscription :', err);
          const msg = err.error?.message || "Une erreur est survenue lors de l'inscription.";
          this.notificationService.error('Attention', msg);
        }
      })
    );
  }
}
