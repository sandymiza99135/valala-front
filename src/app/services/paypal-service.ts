// paypal.service.ts
import { Injectable } from '@angular/core';
import { loadScript } from '@paypal/paypal-js';

@Injectable({ providedIn: 'root' })
export class PaypalService {
  paypal: any;

  async load(clientId: string) { 
    console.log(this.paypal);
    
    if (!this.paypal) {
      
      const paypal = await loadScript({
        clientId,
        currency: 'EUR',
        intent: 'capture'
      });
      console.log(paypal);

      if (!paypal) {
        throw new Error('PayPal SDK failed to load');
      }

      this.paypal = paypal;
    }
    return this.paypal;
  }
}
