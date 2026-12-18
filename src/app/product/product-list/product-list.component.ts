import { Component, OnInit } from '@angular/core';
import { ProductService } from 'src/app/services/product-service';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'll-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  isLoaded: boolean = false;
  products: any[] = [];
  currentPage: number = 1;
  pageSize: number = 6;
  totalPages: number = 1;
  totalItems: number = 0;
  search: string = "";
  category: string = "";
  isSearchVisible: boolean = false; // La barre est masquée par défaut

  toggleSearch() {
    this.isSearchVisible = !this.isSearchVisible;
  }

  constructor(
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.category = params.get('category') || "";
      this.getAllProduct({
        page: this.currentPage,
        limit: this.pageSize,
        search: this.search,
        category: this.category
      });
    });
  }

  // --- Gestion de l'affichage du contenu du pack ---
  togglePackContent(product: any) {
    product.showPackContent = !product.showPackContent;
  }

  goToDetails(product: any) {
    this.router.navigate(['/products', product.id], { 
      state: { data: product } 
    });
  }

  getAllProduct(payload: any) {
    this.isLoaded = true;
    this.productService.getProducts(payload).subscribe({
      next: (res) => {
        this.totalItems = res.total;
        this.totalPages = res.totalPages;
        
        this.products = res.data.map((prod: any) => {
          // On initialise la visibilité du contenu à false pour chaque produit
          prod.showPackContent = false;
          
          if (prod.image_url && !prod.image_url.startsWith('http')) {
            prod.image_url = environment.apiUrl + prod.image_url;
          }
          return prod;
        });

        this.isLoaded = false;
      },
      error: (err) => {
        console.error('Error fetching products', err);
        this.isLoaded = false;
      }
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.getAllProduct({
      page: this.currentPage, 
      limit: this.pageSize, 
      search: this.search, 
      category: this.category
    });
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.getAllProduct({
        page: this.currentPage, 
        limit: this.pageSize, 
        search: this.search, 
        category: this.category
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}