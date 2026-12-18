import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AuthService } from 'src/app/services/auth-service';

interface MediaItem {
  url: string;
  isExisting: boolean;
  isDeleted: boolean; // ✅ NOUVEAU: pour marquer comme supprimé
}

@Component({
  selector: 'activity-form-dialog',
  templateUrl: './activity-form-dialog.component.html',
  styleUrls: ['./activity-form-dialog.component.scss']
})
export class ActivityFormDialogComponent implements OnInit {
  
  newActivity: any = {
    titre: "",
    description: "",
    date_activite: "", 
    lieu: "",
    statut: "",
    user_id: null
  };

  isEditMode = false;
  imagesBase64: MediaItem[] = [];
  user: any;

  constructor(
    public dialogRef: MatDialogRef<ActivityFormDialogComponent>,
    private authService: AuthService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit() {
    this.user = this.authService.currentUserValue;
    this.newActivity.user_id = this.user?.id;

    if (this.data && this.data.product) {
      this.isEditMode = true;
      this.newActivity = { ...this.data.product };
      
      // Charger les médias existants avec les flags
      if (this.data.product.images && Array.isArray(this.data.product.images)) {
        this.imagesBase64 = this.data.product.images.map((url: string) => ({
          url: url,
          isExisting: true,
          isDeleted: false // Pas encore supprimé
        }));
      }
    }
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();

        // --- TRAITEMENT VIDÉO ---
        if (file.type.startsWith('video/')) {
          reader.onload = (e: any) => {
            this.imagesBase64.push({
              url: e.target.result,
              isExisting: false,
              isDeleted: false
            });
          };
          reader.readAsDataURL(file);
        } 
        // --- TRAITEMENT IMAGE ---
        else if (file.type.startsWith('image/')) {
          reader.onload = (e: any) => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              const targetSize = 800; 
              canvas.width = targetSize;
              canvas.height = targetSize;

              if (ctx) {
                const minSide = Math.min(img.width, img.height);
                const sx = (img.width - minSide) / 2;
                const sy = (img.height - minSide) / 2;
                ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
                
                const base64 = canvas.toDataURL(file.type, 0.8);
                this.imagesBase64.push({
                  url: base64,
                  isExisting: false,
                  isDeleted: false
                });
              }
            };
          };
          reader.readAsDataURL(file);
        }
      });
    }

    event.target.value = '';
  }

  /**
   * Vérifie si c'est une vidéo
   */
  isVideo(media: MediaItem): boolean {
    if (!media || !media.url) return false;
    const url = media.url;
    return url.startsWith('data:video') || 
           url.includes('.mp4') || 
           url.includes('.mov') || 
           url.includes('.webm') ||
           url.includes('/video/');
  }

  /**
   * ✅ SUPPRESSION INTELLIGENTE
   * - Si c'est un média existant: on le marque comme supprimé (pas de suppression physique)
   * - Si c'est un nouveau média: on le retire complètement du tableau
   */
  removeMedia(index: number) {
    const media = this.imagesBase64[index];
    
    if (media.isExisting) {
      // ✅ Média existant: on le MASQUE mais on le garde en mémoire
      this.imagesBase64[index].isDeleted = true;
      console.log('🗑️ Média existant marqué pour suppression:', media.url);
    } else {
      // ✅ Nouveau média: on le supprime complètement
      this.imagesBase64.splice(index, 1);
      console.log('❌ Nouveau média retiré du tableau');
    }
  }

  /**
   * ✅ RESTAURER un média existant marqué comme supprimé
   */
  restoreMedia(index: number) {
    if (this.imagesBase64[index].isExisting) {
      this.imagesBase64[index].isDeleted = false;
      console.log('♻️ Média restauré:', this.imagesBase64[index].url);
    }
  }

  /**
   * Obtient les médias visibles (non supprimés)
   */
  getVisibleMedia(): MediaItem[] {
    return this.imagesBase64.filter(m => !m.isDeleted);
  }

  /**
   * Obtient les médias supprimés (pour les afficher séparément si besoin)
   */
  getDeletedMedia(): MediaItem[] {
    return this.imagesBase64.filter(m => m.isDeleted);
  }

  /**
   * Sauvegarde avec gestion des suppressions
   */
  onSave() {
    // ✅ Médias à conserver (existants non supprimés + nouveaux)
    const finalImages = this.imagesBase64
      .filter(media => !media.isDeleted)
      .map(media => media.url);

    console.log('📤 Envoi des médias:', {
      total: this.imagesBase64.length,
      conservés: finalImages.length,
      supprimés: this.imagesBase64.filter(m => m.isDeleted).length
    });
    console.log(this.newActivity);
    

    this.dialogRef.close({
      product: this.newActivity,
      images: finalImages // Seulement les médias non supprimés
    });
  }

  onCancel() {
    this.dialogRef.close();
  }

  /**
   * Vérifie si un média est existant
   */
  isExistingMedia(media: MediaItem): boolean {
    return media.isExisting;
  }

  /**
   * Vérifie si un média est marqué pour suppression
   */
  isDeletedMedia(media: MediaItem): boolean {
    return media.isDeleted;
  }
}