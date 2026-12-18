import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'product-form-dialog',
  templateUrl: './product-form-dialog.component.html',
  styleUrls: ['./product-form-dialog.component.scss']
})
export class ProductFormDialogComponent implements OnInit {
  newProduct: any = {
    name: '',
    category_id: '',
    description: '',
    price: null,
    original_price: 0,
    discount_value: 0,
    stock: null,
    is_pack: false,
    is_flexible: false, // Nouveau
    flex_slots: 0,      // Nouveau
    productIds: []
  };

  isEditMode = false;
  categories: any[] = [];
  allAvailableProducts: any[] = []; 
  imageList: string[] = []; // Liste des base64 pour la galerie

  constructor(
    public dialogRef: MatDialogRef<ProductFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any 
  ) {}

  ngOnInit() {
    this.categories = this.data.categories || [];
    this.allAvailableProducts = this.data.allProducts || [];
    this.allAvailableProducts =this.allAvailableProducts.filter((c: any) => c.category_name !="Pack");
    console.log(this.allAvailableProducts);
    
    if (this.data.product) {
      this.isEditMode = true;
      this.newProduct = { ...this.data.product };
      
      // Gestion des produits du pack
      if (this.newProduct.is_pack && this.newProduct.pack_contents) {
        this.newProduct.productIds = this.newProduct.pack_contents.map((p: any) => p.id)
        this.updateOriginalPrice();
      }

      // Gestion de la galerie d'images reçue du backend
      if (this.newProduct.images) {
        this.imageList = this.newProduct.images.map((img: any) => img.image_url);
      }
    }
  }

  // --- Logique de Calcul ---
  updateOriginalPrice() {
    if (!this.newProduct.is_pack) {
      this.newProduct.original_price = 0;
      return;
    }
    this.newProduct.category_id = 3;
    const total = this.newProduct.productIds.reduce((sum: number, id: number) => {
      const prod = this.allAvailableProducts.find(p => p.id === id);
      return sum + (prod ? Number(prod.price) : 0);
    }, 0);

    this.newProduct.original_price = total;
    this.applyDiscount();
  }

  applyDiscount() {
    if (this.newProduct.original_price > 0) {
      const discountAmount = (Number(this.newProduct.discount_value) || 0) * this.newProduct.original_price / 100;
      this.newProduct.price = Math.max(0, this.newProduct.original_price - discountAmount);
    }
  }

  // --- Gestion des Images (Multiples) ---
  onFilesSelected(event: any) {
    const files: FileList = event.target.files;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        // Optionnel : Tu peux ajouter ici ta logique de compression Canvas si besoin
        this.imageList.push(e.target.result);
      };
      reader.readAsDataURL(file);
    });
  }

  removeImage(index: number) {
    this.imageList.splice(index, 1);
  }

  // --- Utilitaires ---
  getProductName(id: number): string {
    const prod = this.allAvailableProducts.find(p => p.id === id);
    return prod ? prod.name : 'Inconnu';
  }

  removeProduct(id: number): void {
    const index = this.newProduct.productIds.indexOf(id);
    if (index >= 0) {
      this.newProduct.productIds.splice(index, 1);
      this.updateOriginalPrice();
    }
  }

  onSave() {
    // On renvoie l'objet complet avec le tableau d'images
    if (this.newProduct.is_pack) {
      this.newProduct.category_id = 3;
    }
    this.dialogRef.close({
      ...this.newProduct,
      images: this.imageList // Tableau de base64 envoyé au backend
    });
  }

  onCancel() {
    this.dialogRef.close();
  }
}