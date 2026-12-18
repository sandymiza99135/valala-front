import { Component, OnInit } from '@angular/core';
import { DonService } from 'src/app/services/don-service';
@Component({
  selector: 'dashboard-material-don',
  templateUrl: './dashboard-material-don.component.html',
  styleUrls: ['./dashboard-material-don.component.scss']
})
export class DashboardMaterialDonComponent implements OnInit {
  materialDons: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 1;
  currentStatusFilter: string = '';

  constructor(private materialService: DonService) {}

  ngOnInit(): void {
    this.loadMaterialDons();
  }

  loadMaterialDons() {
    this.materialService.getAllMaterialDon(this.currentPage, this.pageSize, this.currentStatusFilter).subscribe({
      next: (res) => {
        this.materialDons = res.data;
        this.totalPages = res.pagination.totalPages;
        this.currentPage = res.pagination.page;
      },
      error: (err) => console.error('Erreur chargement matériel', err)
    });
  }

  // Fonction clé : Confirmer la réception et envoyer le mail
  confirmReceipt(don: any) {
    if (confirm(`Confirmer la réception du don de ${don.donor_name} ? Un email d'accusé sera envoyé.`)) {
      this.materialService.updateStatus(don.id, 'received').subscribe({
        next: () => {
          don.status = 'received'; // Mise à jour locale visuelle
          alert('Réception confirmée et email envoyé au donateur.');
          this.loadMaterialDons(); // Rafraîchir la liste
        },
        error: (err) => alert("Erreur lors de la mise à jour : " + err.message)
      });
    }
  }

  onStatusFilter(event: any) {
    this.currentStatusFilter = event.target.value;
    this.currentPage = 1;
    this.loadMaterialDons();
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.loadMaterialDons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'received': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }
}