import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HttpClientJsonpModule } from "@angular/common/http";
import { ActivityRoutingModule } from "./activity-routing.module";
import { SharedModule } from "../shared/shared.module";
import { ActivityDetailComponent } from "./activity-details/activity-details.component";
import { ActivityComponent } from "./activity.component";
import { ProjectComponent } from "./project/project.component";

@NgModule({
  declarations: [ActivityComponent,ActivityDetailComponent,ProjectComponent
  ],
  imports: [CommonModule, SharedModule,ActivityRoutingModule,HttpClientJsonpModule,SharedModule]
})
export class ActivityModule {}