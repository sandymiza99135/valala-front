import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DonComponent } from './don.component';
import { BenevolatComponent } from './benevolat/benvolat.component';

const routes: Routes = [
  {
    path: '',
    component: DonComponent,
    // data: { 
    //   hero: { 
    //     badge : "Découvrez notre impact",
    //     title: '<span>Nos Activités & Événements</span>', 
    //     subtitle: "Explorez nos actions réalisées, nos événements à venir et l'engagement de notre association sur le terrain." 
    //   } 
    // }
  },{
    path:"benevolat",
    component :BenevolatComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DonRoutingModule {}