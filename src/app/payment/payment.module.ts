import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgParticlesModule } from 'ng-particles';
import { PaymentRoutingModule } from './payment-routing.module';
import { SuccessPayementComponent } from './success/success-payment.component';
import { PayementComponent } from './payment.component';
import { NgxPayPalModule } from 'ngx-paypal';
import { NgxStripeModule } from 'ngx-stripe';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [SuccessPayementComponent,PayementComponent],
  imports: [CommonModule, PaymentRoutingModule, NgParticlesModule,NgxPayPalModule,FormsModule,
     NgxStripeModule ]
})
export class PaymentModule {}
