import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'll-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent implements OnInit {
  teamMembers: any[] = [
    {
      name: 'Helenah Edouard',
      role: 'Présidente',
      image: 'assets/images/teams/helenah.jpeg',
      facebook: '#',
      whatsapp: '#'
    },
    {
      name: 'Sophie Manuellä ALLAWI ',
      role: 'Secretaire',
      image: 'assets/images/teams/sophie_secretaire.jpeg',
      facebook: '#',
      whatsapp: '#'
    },
    {
      name: 'ZAFERA Florine Angela ',
      role: 'Coordinatrice',
      image: 'assets/images/teams/florine_cordinatrice.jpeg',
      facebook: '#',
      whatsapp: '#'
    },
    {
      name: 'Valérie MANAITSY ',
      role: 'Benevole',
      image: 'assets/images/teams/valerie_benevole.jpeg',
      facebook: '#',
      whatsapp: '#'
    },
    {
      name: 'Directrice Bereketa «  Madame Véronique »',
      role: 'Benevole',
      image: 'assets/images/teams/veronique.jpeg',
      facebook: '#',
      whatsapp: '#'
    },
    {
      name: 'François PATTE',
      role: 'Benevole',
      image: 'assets/images/teams/francois.jpeg',
      facebook: '#',
      whatsapp: '#'
    },
  ];

  constructor() { }

  ngOnInit(): void {
  }

}
