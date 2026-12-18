import { Component, OnInit } from '@angular/core';
import { DonService } from 'src/app/services/don-service';

@Component({
  selector: 'dashboard-saved-don',
  templateUrl: './dashboard-saved-don.component.html',
  styleUrls: ['./dashboard-saved-don.component.scss']
})
export class DashboardSavedDonComponent implements OnInit {
  view = 'list';
  dons: any [] = []; 
  currentPage: number = 1;
  pageSize: number = 10; // Nombre d'activités par page
  totalPages: number = 1;
  totalItems: number = 0;
  
  constructor(
    private donService : DonService
  ) {}
getAllDon() {
  // Remplacez par votre appel API vers Node.js
  this.donService.getAllDon(this.currentPage,this.pageSize).subscribe({
    next: (res) => {
      console.log('categories all!', res);
      this.totalItems = res.pagination.totalItems;
      this.totalPages = res.pagination.totalPages;
      this.currentPage = res.pagination.currentPage;
      this.dons = res.data

      //sthis.showForm = false; // Fermer le formulaire
      //this.loadProducts();   // Rafraîchir votre liste de produits
    },
    error: (err) => console.error('Error adding product', err)
  });
}
goToPage(page: number) {
  if (page >= 1 && page <= this.totalPages) {
    this.currentPage = page;
    this.getAllDon(); // Rappel de l'API avec la nouvelle page
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Optionnel : remonte en haut
  }
}


  ngOnInit(): void {
    //this.products = productsDB.Product;
    this.getAllDon();
    //this.getAllProduct({});
    
  }
}
