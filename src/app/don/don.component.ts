import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DonService } from '../services/don-service';

@Component({
  selector: 'don',
  templateUrl: './don.component.html',
  styleUrls: ['./don.component.scss']
})
export class DonComponent implements OnInit {
  donForm!: FormGroup;
  
  donationType: 'money' | 'material' = 'money';
  isLoading: boolean = false;
  
  selectedAmount: number = 20;
  presetAmounts: number[] = [10, 20, 50, 100];
  currentImpactImage: string = 'assets/images/kit2.jpeg';

  constructor(private fb: FormBuilder, private router: Router, private donService: DonService) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.donForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      amount: [this.selectedAmount, [Validators.required, Validators.min(1)]],
      items: [''],
      appointmentType: ['drop_off'],
      scheduledAt: [''],
      address: ['']
    });
    this.updateValidators();
  }

  setDonationType(type: 'money' | 'material'): void {
    this.donationType = type;
    this.updateValidators();
    this.updateImpact();
  }

  private updateValidators(): void {
    const amountControl = this.donForm.get('amount');
    const itemsControl = this.donForm.get('items');
    const dateControl = this.donForm.get('scheduledAt');

    if (this.donationType === 'money') {
      amountControl?.setValidators([Validators.required, Validators.min(1)]);
      itemsControl?.clearValidators();
      dateControl?.clearValidators();
    } else {
      amountControl?.clearValidators();
      itemsControl?.setValidators([Validators.required, Validators.minLength(5)]);
      dateControl?.setValidators([Validators.required]);
    }
    
    amountControl?.updateValueAndValidity();
    itemsControl?.updateValueAndValidity();
    dateControl?.updateValueAndValidity();
  }

  // Sélection via les boutons ronds
  selectAmount(amt: number): void {
    this.selectedAmount = amt;
    this.donForm.patchValue({ amount: amt });
    this.updateImpact();
  }

  // Mise à jour si l'utilisateur tape manuellement
  onAmountInput(event: any): void {
    const val = event.target.value;
    this.selectedAmount = val ? parseFloat(val) : 0;
    this.updateImpact();
  }

  updateImpact(): void {
    if (this.donationType === 'material') {
      this.currentImpactImage = 'assets/images/cahier.jpg';
      return;
    }

    const amt = this.selectedAmount;
    if (amt < 15) this.currentImpactImage = 'assets/images/cahier.jpeg';
    else if (amt < 50) this.currentImpactImage = 'assets/images/kit2.jpeg';
    else if (amt < 100) this.currentImpactImage = 'assets/images/vestimentaire.jpeg';
    else this.currentImpactImage = 'assets/images/education.jpg';
  }

  getImpactMessage(): string {
    if (this.donationType === 'material') {
      return "redistribuer des biens essentiels (vêtements, fournitures, outils) directement aux familles de Belo sur Tsiribihina.";
    }

    const amt = this.selectedAmount;
    if (amt <= 10) return "fournir des fournitures scolaires de base pour un enfant.";
    if (amt <= 25) return "offrir un kit complet (cartable, cahiers, stylos) pour la rentrée.";
    if (amt <= 50) return "contribuer à l'aide vestimentaire.";
    if (amt <= 100) return "parrainer la scolarité et la nutrition d'un enfant pendant plusieurs mois.";
    return "soutenir durablement nos actions contre la malnutrition à Madagascar.";
  }

  async processDonation(): Promise<void> {
    if (this.donForm.invalid) return;

    this.isLoading = true;
    const formValue = this.donForm.value;

    try {
      if (this.donationType === 'money') {
        this.router.navigate(['/payment/page'], { 
          queryParams: { 
            type: "don",
            amount: formValue.amount,
            name: `${formValue.firstName} ${formValue.lastName}`,
            email: formValue.email
          } 
        });
      } else {
        this.donService.createMaterialDonation(formValue).subscribe({
          next: (res: any) => {
            alert('Merci ! Votre proposition de don matériel a été enregistrée.');
            this.donForm.reset();
            this.setDonationType('money');
          },
          error: (err) => alert("Une erreur est survenue, veuillez réessayer.")
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Une erreur est survenue.');
    } finally {
      this.isLoading = false;
    }
  }
}