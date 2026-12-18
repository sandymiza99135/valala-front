import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ContactService } from '../services/contact-service';
import { NotificationService } from '../services/notification-service';

@Component({
  selector: 'll-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent implements OnInit {
  contactForm!: FormGroup;
  loading = false;
  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  constructor(
    private fb: FormBuilder,
    private contactService: ContactService,
    private notificationService : NotificationService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s-]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      subject: ['', [Validators.required, Validators.minLength(3)]],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.contactForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      Object.keys(this.contactForm.controls).forEach(key => {
        this.contactForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.statusMessage = '';

    this.contactService.sendContactMessage(this.contactForm.value).subscribe({
      next: (response) => {
        this.statusType = 'success';
        this.statusMessage = 'Votre message a été envoyé avec succès ! Nous vous répondrons plutard.';
         this.notificationService.success('Succès',this.statusMessage);
        this.contactForm.reset();
        
        // Masquer le message après 5 secondes
        setTimeout(() => {
          this.statusMessage = '';
        }, 5000);
      },
      error: (error) => {
        this.statusType = 'error';
        this.statusMessage = error.error?.message || 'Une erreur est survenue. Veuillez réessayer.';
          this.notificationService.error('Error',this.statusMessage);
        
        setTimeout(() => {
          this.statusMessage = '';
        }, 5000);
      }
    });
  }
}