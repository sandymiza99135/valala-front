import { HttpClient } from '@angular/common/http';
import { Component, NgZone, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth-service';
import { NotificationService } from 'src/app/services/notification-service';
import { environment } from 'src/environments/environment';
import { Subscription } from 'rxjs';

declare var google: any;

@Component({
  selector: 'll-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {

  // Champs du formulaire
  email: string = '';
  password: string = '';

  // États UI
  showPassword: boolean = false;
  isLoading: boolean = false;

  private subscriptions = new Subscription();

  constructor(
    private ngZone: NgZone,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.checkVerifiedParam();
    this.initGoogleLogin();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // -----------------------------------------------
  // Vérification du paramètre ?verified=true
  // -----------------------------------------------
  private checkVerifiedParam(): void {
    this.subscriptions.add(
      this.route.queryParams.subscribe(params => {
        if (params['verified'] === 'true') {
          this.notificationService.success(
            'Compte vérifié !',
            'Votre adresse email a été confirmée avec succès. Vous pouvez maintenant vous connecter.'
          );
        }
      })
    );
  }

  // -----------------------------------------------
  // Initialisation du bouton Google
  // -----------------------------------------------
  private initGoogleLogin(): void {
    setTimeout(() => {
      try {
        google.accounts.id.initialize({
          client_id: '96931574842-lov870nsgigetaop3oco6k825v2i028s.apps.googleusercontent.com',
          callback: (response: any) => this.handleGoogleLogin(response)
        });

        google.accounts.id.renderButton(
          document.getElementById('googleBtn'),
          { theme: 'outline', size: 'large', width: 300, locale: 'fr' }
        );
      } catch (error) {
        console.warn('Google Sign-In non disponible :', error);
      }
    }, 100);
  }

  // -----------------------------------------------
  // Connexion via Google
  // -----------------------------------------------
  handleGoogleLogin(response: any): void {
    const idToken = response.credential;

    this.ngZone.run(() => {
      this.isLoading = true;

      this.http.post(`${environment.apiUrl}/api/auth/google`, { token: idToken })
        .subscribe({
          next: (res: any) => {
            this.isLoading = false;
            if (res.status !== 200) {
              this.notificationService.error('Attention', res.message);
            } else {
              this.notificationService.success('Succès', res.message);
              this.authService.setSession(res.user, res.token);
              this.router.navigate(['/']);
            }
          },
          error: (err) => {
            this.isLoading = false;
            console.error('Erreur Google login :', err);
            const msg = err.error?.message || 'Erreur lors de la connexion Google.';
            this.notificationService.error('Attention', msg);
          }
        });
    });
  }

  // -----------------------------------------------
  // Connexion email / mot de passe
  // -----------------------------------------------
  login(): void {
    if (!this.email.trim() || !this.password.trim()) {
      this.notificationService.error('Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }

    this.isLoading = true;

    this.subscriptions.add(
      this.authService.loginUser({ email: this.email, password: this.password })
        .subscribe({
          next: (res: any) => {
            this.isLoading = false;
            console.log(res);
            
            if (res.status !== 200) {
              this.notificationService.error('Attention', res.message);
            } else {
              this.notificationService.success('Succès', res.message);
              this.authService.setSession(res.user, res.token);
              this.router.navigate(['/']);
            }
          },
          error: (err) => {
            this.isLoading = false;
            console.error('Erreur login :', err);
            const msg = err.error?.message || 'Identifiants incorrects. Veuillez réessayer.';
            this.notificationService.error('Attention', msg);
          }
        })
    );
  }
}