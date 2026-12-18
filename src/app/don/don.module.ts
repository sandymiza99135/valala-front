import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HttpClientJsonpModule } from "@angular/common/http";
import { SharedModule } from "../shared/shared.module";
import { DonComponent } from "./don.component";
import { DonRoutingModule } from "./don-routing.module";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { BenevolatComponent } from "./benevolat/benvolat.component";

@NgModule({
  declarations: [DonComponent,BenevolatComponent],
  imports: [FormsModule,         // 2. Ajoutez ceci pour [(ngModel)]
    ReactiveFormsModule,CommonModule, SharedModule,DonRoutingModule,HttpClientJsonpModule]
})
export class DonModule {}