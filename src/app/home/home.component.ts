import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'll-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  particlesOptions = {
    fpsLimit: 30,
    detectRetina: false,
    particles: {
      number: { value: 40 },
      color: {
        value: ['#ffffff', '#ffffff']
      },
      size: {
        value: 1
      },
      lineLinked: {
        enable: true,
        color: 'random'
      },
      move: {
        enable: true,
        speed: 1.5
      }
    }
  };
  constructor(private router :Router) {}
  goToDon() {
  this.router.navigate(['/don']).then(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth' // Effet de glissement doux
    });
  });
  
}
goToBenevol() {
  this.router.navigate(['/don/benevolat']).then(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth' // Effet de glissement doux
    });
  });
  
}


  ngOnInit(): void {}
}
