import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatMenuModule } from '@angular/material/menu';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardLayoutComponent } from './dashboard-layout/dashboard-layout.component';
import { DashboardIndexComponent } from './dashboard-index/dashboard-index.component';
import { SharedModule } from '../shared/shared.module';
import { DashboardSavedItemComponent } from './dashboard-saved-item/dashboard-saved-item.component';
import { DashboardProfileComponent } from './dashboard-profile/dashboard-profile.component';
import { DashboardOrderComponent } from './dashboard-order/dashboard-order.component';
import { FormsModule } from '@angular/forms';
import { StatCardComponent } from './stat-card/stat-card.component';
import { ProductFormDialogComponent } from './popup/add-update-product/product-form-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { DashboardSavedActivityComponent } from './dashboard-saved-activity/dashboard-saved-actiity.component';
import { ActivityFormDialogComponent } from './popup/add-update-activity/activity-form-dialog.component';
import { DashboardSavedDonComponent } from './dashboard-saved-don/dashboard-saved-don.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { DashboardMaterialDonComponent } from './dashboard-material-don/dashboard-material-don.component';

@NgModule({
  declarations: [
    DashboardMaterialDonComponent,
    DashboardLayoutComponent,
    DashboardIndexComponent,
    DashboardSavedItemComponent,
    DashboardProfileComponent,
    DashboardSavedDonComponent,
    StatCardComponent,
    DashboardOrderComponent,
    DashboardSavedActivityComponent,
    ProductFormDialogComponent
,ActivityFormDialogComponent  ],
  imports: [CommonModule,
     DashboardRoutingModule,
     SharedModule,
      MatMenuModule,
      FormsModule,
      MatDialogModule,
      MatFormFieldModule ,
      MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatIconModule,
    MatButtonModule
    ]
})
export class DashboardModule {}
