import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from 'src/app/services/card-service';
import { ProductService } from 'src/app/services/product-service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'll-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss']
})
export class ProductDetailsComponent implements OnInit {
  product: any;
  selectedImage: string | null = null;
  selectedFlexItems: any[] = []; 
  
  // Variables de calcul dynamiques sécurisées
  currentPackPrice: number = 0;
  totalOriginalPrice: number = 0;
  savings: number = 0;
  isLoading: boolean = true;

  constructor(
    private router: Router, 
    private productService: ProductService,
    private activatedRoute: ActivatedRoute,
    private cartService: CartService
  ) {
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.product = navigation.extras.state['data'];
    }
  }

  ngOnInit(): void {
    // if (!this.product) {
      const id = this.activatedRoute.snapshot.paramMap.get('id');
      if (id) this.loadProductFromApi(parseInt(id));
    // } else {
    //   this.initProduct();
    // }
  }

  initProduct() {
    this.isLoading = false;
    if (this.product) {
      this.selectedImage = this.product.images[0].image_url;
      this.selectedFlexItems = [];
      
      // Initialisation des prix
      this.currentPackPrice = Number(this.product.price || 0);
      this.totalOriginalPrice = Number(this.product.original_price || this.product.price || 0);
      
      // Calcul initial de la remise pour les packs fixes
      if (this.product.is_pack && !this.product.is_flexible) {
        this.calculateSavings(this.totalOriginalPrice, this.currentPackPrice);
      }
    }
  }

  loadProductFromApi(id: number) {
    this.isLoading = true;
    this.productService.getByProduct(id).subscribe({
      next: (res) => {
        this.product = res.data;
        const baseUrl = environment.apiUrl + '/';
        if (this.product.image_url && !this.product.image_url.startsWith('http')) {
          this.product.image_url = baseUrl + this.product.image_url;
        }
        // Normalisation des images du contenu du pack
        if (this.product.pack_contents) {
          this.product.pack_contents.forEach((item: any) => {
            if (item.image_url && !item.image_url.startsWith('http')) {
              item.image_url = baseUrl + item.image_url;
            }
          });
        }
        this.initProduct();
      },
      error: (err) => (this.isLoading = false)
    });
  }

  toggleFlexSelection(item: any) {
    const index = this.selectedFlexItems.findIndex(i => i.id === item.id);
    if (index > -1) {
      this.selectedFlexItems.splice(index, 1);
    } else if (this.selectedFlexItems.length < Number(this.product.flex_slots)) {
      this.selectedFlexItems.push(item);
    }
    this.recalculateDynamicPrice();
  }

  recalculateDynamicPrice() {
    if (!this.product.is_flexible) return;

    // 1. Somme des prix unitaires des articles choisis
    this.totalOriginalPrice = this.selectedFlexItems.reduce((sum, item) => sum + Number(item.price || 0), 0);
    
    // 2. Application de la remise (%)
    console.log("this.totalOriginalPrice  : ",this.totalOriginalPrice);
    const discountPercent = Number((this.product.discount_label.replace("%","")).replace("-","") || 0);
    console.log("discountPercent  : ",discountPercent);
    
    
    if (discountPercent > 0) {
      this.savings = (this.totalOriginalPrice * discountPercent) / 100;
      console.log("this.saving : ",this.savings);
      
      this.currentPackPrice = this.totalOriginalPrice - this.savings;
      
    } else {
      this.savings = 0;
      this.currentPackPrice = this.totalOriginalPrice;
    }
    this.product.price = this.currentPackPrice;
  }

  calculateSavings(original: number, current: number) {
    this.savings = original - current;
  }

  isItemSelected(item: any): boolean {
    return this.selectedFlexItems.some(i => i.id === item.id);
  }

  addToCart() {
    if (this.product) {
      const itemToCart = { 
        ...this.product,
        price: this.product.is_flexible ? this.currentPackPrice : this.product.price,
        selected_contents: this.product.is_flexible ? [...this.selectedFlexItems] : this.product.pack_contents,
        applied_savings: this.savings
      };
      this.cartService.addToCart(itemToCart);
      alert('Produit ajouté au panier !');
    }
  }
  goToProducts(){
    this.router.navigateByUrl("/products/list")
  }
  contactAssociation(){
    this.router.navigateByUrl("/contact")
  }

  viewAnotherProduct() { this.router.navigate(["/products"]); }
  goToCart() { this.router.navigate(["/products/incart"]); }
}