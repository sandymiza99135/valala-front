import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StripeCardElementOptions } from '@stripe/stripe-js';
import { StripeCardComponent, StripeService } from 'ngx-stripe';

import { ProductService } from '../services/product-service';
import { CartService } from '../services/card-service';
import { AuthService } from '../services/auth-service';
import { NotificationService } from '../services/notification-service';
import { DonService } from '../services/don-service';
import { PaypalService } from '../services/paypal-service'; // Importez votre nouveau service
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PayementComponent implements OnInit, AfterViewInit {
  type: 'don' | 'achat' = 'don';
  subtotal: number = 0;
  label: string = '';
  name: string = "";
  email: string = "";
  address : string = ""
  phone : string = "";
  products: any[] = [];
  cartItems$: Observable<any[]>;
  isLoading: boolean = false;
  
  // Remplacez par votre Client ID (Sandbox pour vos tests actuels)
  private readonly PAYPAL_CLIENT_ID = environment.paypal_client_Id; 

  @ViewChild(StripeCardComponent) paymentElement: StripeCardComponent;

  cardOptions: StripeCardElementOptions = {
    style: {
      base: {
        color: '#32325d',
        fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
        fontSize: '16px',
      }
    }
  };

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private stripeService: StripeService,
    private notificationService: NotificationService,
    private authService: AuthService,
    private cartService: CartService,
    private produitService: ProductService,
    private donService: DonService,
    private paypalService: PaypalService, // Injection du service
    private router: Router
  ) {
    this.cartService.loadCart();
    this.cartItems$ = this.cartService.cart$;
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.type = params['type'] || 'don';
      this.email = params['email'] || '';
      this.name = params['name'] || '';
      this.subtotal = Number(params['amount']) || 0;
      this.label = this.type === 'don' ? 'Soutenir l\'association' : 'Régler ma commande';
    });

    this.cartItems$.subscribe(items => {
      this.products = items;
      if (this.type === 'achat') {
        this.subtotal = this.cartService.getTotalPrice();
      }
    });
  }

  async ngAfterViewInit(): Promise<void> {
    try {
      // Chargement sécurisé du SDK via votre service
      const paypalSDK = await this.paypalService.load(this.PAYPAL_CLIENT_ID);
      if (paypalSDK) {
        this.renderPaypalButton(paypalSDK);
      }
    } catch (error) {
      console.error('Erreur lors du chargement de PayPal SDK', error);
      this.notificationService.error('Erreur', 'Impossible de charger le module PayPal.');
    }
  }

  // ==========================================
  // LOGIQUE PAYPAL
  // ==========================================
  renderPaypalButton(paypalSDK: any): void {
    const container = document.getElementById('paypal-button-container');
    if (!container) return;
    container.innerHTML = '';

    paypalSDK.Buttons({
      style: { layout: 'vertical', color: 'blue', shape: 'rect' },

      createOrder: async (data: any, actions: any) => {
        try {
          // 1. Création de l'ordre chez PayPal
          const orderID = await actions.order.create({
            purchase_units: [{
              amount: {
                currency_code: 'EUR', // Aligné avec votre PaypalService
                value: this.subtotal.toFixed(2)
              }
            }]
          });

          // 2. Enregistrement préalable dans votre base de données
          const orderData = {
            orderID: orderID,
            amount: this.subtotal,
            address : this.address,
            phone : this.phone,
            user: { 
              email: this.type === 'don' ? this.email : this.authService.currentUserValue?.email, 
              name: this.type === 'don' ? this.name : this.authService.currentUserValue?.name 
            },
            items: this.type === 'achat' ? this.products : []
          };

          const serviceCall = this.type === 'achat' 
            ? this.produitService.createpaymentPaypal(orderData) 
            : this.donService.createpaymentPaypal(orderData);

          // Utilisation de .toPromise() comme souhaité
          await serviceCall.toPromise();

          return orderID;
        } catch (err) {
          console.error('Erreur createOrder:', err);
          this.notificationService.error('Erreur', 'Impossible d\'initier la transaction.');
          throw err;
        }
      },

      onApprove: (data: any, actions: any) => {
        this.isLoading = true;
        return actions.order.capture().then((details: any) => {
          this.verifyFinalStatus(details.id);
        }).catch((err: any) => {
          this.isLoading = false;
          this.notificationService.error('Erreur', 'Échec de la validation PayPal.');
        });
      },

      onError: (err: any) => {
        this.isLoading = false;
        console.error('PayPal Error:', err);
        this.notificationService.error('Erreur PayPal', 'Le paiement a été interrompu.');
      }
    }).render('#paypal-button-container');
  }

  private verifyFinalStatus(paypalOrderId: string) {
    const checkService = this.type === 'achat' 
      ? this.produitService.checkPaypalPaymentStatus(paypalOrderId) 
      : this.donService.checkPaypalPaymentStatus(paypalOrderId);

    checkService.subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success) {
          if (this.type === 'achat') {
            this.router.navigate(["/success"], { state: { paymentConfirmed: true, orderId: paypalOrderId } });
          } else {
            this.notificationService.success('Merci !', 'Don reçu avec succès.');
            this.router.navigate(["/"]);
          }
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.notificationService.error('Statut', 'Paiement effectué, vérification en cours.');
      }
    });
  }

  // ==========================================
  // LOGIQUE STRIPE
  // ==========================================
  pay() {
    this.isLoading = true;
    const name = this.authService.currentUserValue?.name || this.name || 'Client';
    this.stripeService.createToken(this.paymentElement.element, { name }).subscribe((result) => {
      if (result.token) {
        this.type === "achat" ? this.confirmPaymentOnBackend(result.token.id) : this.confirmDonPaymentOnBackend(result.token.id);
      } else {
        this.isLoading = false;
      }
    });
  }

  private confirmPaymentOnBackend(tokenId: string) {
    const user = this.authService.currentUserValue;
    const paymentData = { token: tokenId, amount: this.subtotal, user: { email: user.email, name: user.name }, items: this.products };
    this.produitService.createpaymentStripe(paymentData).subscribe(res => {
      this.produitService.checkPaypalPaymentStripeStatus(res.id).subscribe(status => {
        this.isLoading = false;
        if (status.success) this.router.navigate(["/success"], { state: { paymentConfirmed: true, orderId: status.orderId } });
      }, () => this.isLoading = false);
    }, () => this.isLoading = false);
  }

  private confirmDonPaymentOnBackend(tokenId: string) {
    const paymentData = { token: tokenId, amount: this.subtotal, user: { email: this.email, name: this.name } };
    this.donService.createpaymentStripe(paymentData).subscribe(res => {
      this.donService.checkPaypalPaymentStripeStatus(res.stripeId).subscribe(status => {
        this.isLoading = false;
        if (status.success) {
          this.notificationService.success('Succès', 'Merci pour votre don !');
          this.router.navigate(["/"]);
        }
      }, () => this.isLoading = false);
    }, () => this.isLoading = false);
  }
}