import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ActivityService } from 'src/app/services/activity-serice';
import { environment } from 'src/environments/environment';

interface MediaItem {
  url: string;
  type: 'image' | 'video';
  thumbnail?: string;
}

@Component({
  selector: 'app-activity-details',
  templateUrl: './activity-details.component.html',
  styleUrls: ['./activity-details.component.scss']
})
export class ActivityDetailComponent implements OnInit {
  activity: any;
  selectedMedia: MediaItem | null = null;
  mediaList: MediaItem[] = [];

  constructor(
    private route: ActivatedRoute,
    private activityService: ActivityService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.getDetail(parseInt(id));
    }
  }

  async getDetail(id: number) {
    this.activityService.getActivityById(id).subscribe({
      next: async (res) => {
        const rawMedia = res.images || [];
        
        this.mediaList = await Promise.all(rawMedia.map(async (mediaUrl: string) => {
          const fullUrl = this.getFullMediaUrl(mediaUrl);
          const mediaType = this.getMediaType(fullUrl);
          let thumbnail = '';

          if (mediaType === 'video') {
            if (fullUrl.includes('cloudinary.com')) {
              thumbnail = fullUrl.replace('/video/upload/', '/video/upload/so_1,w_400,h_300,c_fill/');
            } else {
              thumbnail = await this.generateVideoThumbnail(fullUrl);
            }
          } else {
            thumbnail = fullUrl;
          }

          return { url: fullUrl, type: mediaType, thumbnail: thumbnail };
        }));

        this.activity = { ...res };
        if (this.mediaList.length > 0) this.selectedMedia = this.mediaList[0];
      },
      error: (err) => console.error("Erreur", err)
    });
  }

  // PARTAGE
  share(platform: 'facebook' | 'whatsapp') {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(this.activity?.titre || 'Découvrez cette activité');
    let shareUrl = '';

    if (platform === 'facebook') shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    if (platform === 'whatsapp') shareUrl = `https://api.whatsapp.com/send?text=${title}%20${url}`;
    
    window.open(shareUrl, '_blank', 'width=600,height=400');
  }

  copyLink() {
    navigator.clipboard.writeText(window.location.href);
    alert('Lien de l\'activité copié !');
  }

  // UTILS
  formatText(text: string) { return text ? text.replace(/\n/g, '<br>') : ''; }
  
  private getFullMediaUrl(url: string): string {
    return url.startsWith('http') ? url : `${environment.apiUrl}/${url}`;
  }

  private getMediaType(url: string): 'image' | 'video' {
    const videoExt = ['.mp4', '.webm', '.mov', '.avi'];
    return videoExt.some(ext => url.toLowerCase().includes(ext)) ? 'video' : 'image';
  }

  setPreview(media: MediaItem) { this.selectedMedia = media; }
  isVideo(): boolean { return this.selectedMedia?.type === 'video'; }
  isImage(): boolean { return this.selectedMedia?.type === 'image'; }

  async generateVideoThumbnail(videoUrl: string): Promise<string> {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.crossOrigin = 'anonymous';
      video.currentTime = 1;
      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0);
        resolve(canvas.toDataURL('image/jpeg'));
      };
      video.onerror = () => resolve('assets/placeholder.jpg');
    });
  }

  downloadMedia() {
    if (!this.selectedMedia) return;
    const a = document.createElement('a');
    a.href = this.selectedMedia.url;
    a.download = 'media-valala';
    a.click();
  }
}