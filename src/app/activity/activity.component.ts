import { Component, OnInit } from '@angular/core';
import { ActivityService } from '../services/activity-serice';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';

@Component({
  selector: 'activity',
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss']
})
export class ActivityComponent implements OnInit {
  activities: any[] = [];
  currentPage: number = 1;
  totalPages: number = 1;
  totalItems: number = 0;
  searchTerm: string = '';
  statusFilter: string = '';
  showFilters: boolean = true;

  constructor(private activityService: ActivityService, private router: Router) { }

  ngOnInit(): void {
    this.getAllActivities();
  }
  goToDetails(id:number){
     this.router.navigate(['/activites', id]);
  }


 getAllActivities() {
  this.activityService.getAllActivities(this.currentPage, 5, this.searchTerm, this.statusFilter).subscribe({
    next: async (res) => { // 1. On rend le callback 'next' async
      this.totalItems = res.meta?.totalItems || 0;
      this.totalPages = res.meta?.totalPages || 1;

      // 2. On transforme le tableau d'activités en attendant les promesses internes
      this.activities = await Promise.all(res.data.map(async (act: any) => {
        
        // 3. On crée le tableau de promesses pour les images/vidéos de CETTE activité
        const imagePromises = (act.images || []).map(async (im: string) => {
          const fullUrl = this.getFullMediaUrl(im);
          const mediaType = this.getMediaType(fullUrl);

          if (mediaType === 'video') {
            return await this.generateVideoThumbnail(fullUrl);
          }
          return fullUrl;
        });

        // 4. On attend que toutes les miniatures de l'activité soient générées
        const processedImages = await Promise.all(imagePromises);

        // 5. On retourne l'objet activité propre
        return {
          ...act,
          processedImages: processedImages, // Optionnel : garder le tableau propre
          selectedImage: processedImages.length > 0 ? processedImages[0] : 'assets/images/avatar.png'
        };
      }));
      
      console.log("Activités traitées :", this.activities);
    },
    error: (err) => console.error('Erreur activités', err)
  });
}
toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // Cette méthode est appelée par l'enfant via (pageChanged)
  onPageChange(page: number) {
    this.currentPage = page;
    this.getAllActivities();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  setFilter(status: string) {
    this.statusFilter = status === 'tous' ? "" : status;
    this.currentPage = 1; // Toujours revenir à la page 1 lors d'un filtrage
    this.getAllActivities();
  }
  /**
   * Génère une image à partir de la première seconde d'une vidéo
   */
  private async generateVideoThumbnail(videoUrl: string): Promise<string> {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      video.style.display = 'none';
      video.preload = 'metadata';
      video.muted = true;
      video.crossOrigin = 'anonymous'; // Évite les erreurs CORS
      video.src = videoUrl;

      video.onloadedmetadata = () => {
        // On avance à 1s pour éviter l'écran noir de début
        video.currentTime = 1;
      };

      video.onseeked = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context?.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const dataUrl = canvas.toDataURL('image/jpeg');
        console.log("data url after thumbail ",dataUrl);
        resolve(dataUrl);
        
        video.remove(); // Nettoyage mémoire
      };

      video.onerror = () => {
        resolve('assets/video-placeholder.jpg'); // Fallback
      };
    });
  }
  private getFullMediaUrl(mediaUrl: string): string {
    if (!mediaUrl) return '';
    return (mediaUrl.includes('cloudinary.com')) ? mediaUrl : `${environment.apiUrl}/${mediaUrl}`;
  }

  private getMediaType(url: string): 'image' | 'video' {
    const videoExt = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
    return videoExt.some(ext => url.toLowerCase().includes(ext)) || url.includes('/video/') ? 'video' : 'image';
  }
}