import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from 'src/app/services/product-service';

@Component({
  selector: 'app-dashboard-order',
  templateUrl: './dashboard-order.component.html',
  styleUrls: ['./dashboard-order.component.scss']
})
export class DashboardOrderComponent implements OnInit {
  orders: any[] = [];
  currentFilter: string = '';
  isLoading: boolean = false;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.currentFilter = params['status'] || '';
      this.getAllOrder({ status: this.currentFilter });
    });
  }

  getAllOrder(payload: any) {
    this.isLoading = true;
    this.productService.getAllOrders(payload).subscribe({
      next: (res) => {
        this.orders = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement commandes', err);
        this.isLoading = false;
      }
    });
  }

  updateDeliveryStatus(order: any, newStatus: string) {
    const oldStatus = order.delivery_status;
    order.delivery_status = newStatus; // Mise à jour visuelle immédiate

    const updateData = {
      id: order.id,
      delivery_status: newStatus
    };

    this.productService.updateOrderDeliveryStatus(updateData).subscribe({
      next: (res) => {
        console.log(`Commande #${order.id} passée en ${newStatus}`);
        // Ici vous pouvez ajouter un petit toast de succès
      },
      error: (err) => {
        console.error('Erreur API', err);
        order.delivery_status = oldStatus; // Annulation visuelle si l'API échoue
        alert("Impossible de modifier le statut. Veuillez vérifier votre connexion.");
      }
    });
  }

  viewDetails(order: any) {
    this.router.navigate(['/admin/orders', order.id]);
  }
}