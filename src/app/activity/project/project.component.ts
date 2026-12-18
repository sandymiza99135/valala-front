import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-projet',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss']
})
export class ProjectComponent implements OnInit {

  // Données pour le tableau des publics cibles
  publicsCibles = [
    { profil: 'Enfants (3-15 ans)', impact: 'Utilisateurs principaux (éveil, stratégie, socialisation).' },
    { profil: 'Écoles Primaires', impact: 'Partenaires pour des animations pédagogiques renforcées.' },
    { profil: 'Familles', impact: 'Renforcement de la solidarité et partage intergénérationnel.' },
    { profil: 'Jeunes Bénévoles', impact: 'Formation à l\'animation et transmission de valeurs.' }
  ];

  // Variables pour les caractéristiques du terrain
  terrainSurface = 810; // 30m x 27m
  lieu = "Belo-sur-Tsiribihina";

  constructor() { }

  ngOnInit(): void {
    // On pourrait ici scroller automatiquement vers le haut lors du chargement
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  }

  // Méthode pour le bouton de contact
  onContactArtelia(): void {
    console.log("Ouverture du formulaire de partenariat Artelia");
    // Logique pour ouvrir un mail ou un formulaire
    window.location.href = "mailto:votre-association@email.com?subject=Partenariat Artelia - Projet Ludothèque";
  }

}