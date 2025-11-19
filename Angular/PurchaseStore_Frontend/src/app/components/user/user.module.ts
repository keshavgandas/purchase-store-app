import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

import { UserRoutingModule } from './user-routing.module';
import { UserLayoutComponent } from './pages/user-layout/user-layout.component';
import { HomepageComponent } from './pages/homepage/homepage.component';
import { UserHeaderComponent } from './shared/user-header/user-header.component';
import { UserFooterComponent } from './shared/user-footer/user-footer.component';
import { MenubarComponent } from './pages/menubar/menubar.component';
import { MaterialModule } from 'src/app/material.module';
import { SelectSubcategoryDirective } from 'src/app/directives/select-subcategory.directive';

@NgModule({
  declarations: [
    UserLayoutComponent,
    UserHeaderComponent,
    UserFooterComponent,
    MenubarComponent,
    HomepageComponent,
    SelectSubcategoryDirective
  ],
  imports: [
    CommonModule,
    UserRoutingModule,
    MaterialModule,
    NgbDropdownModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatInputModule,
    MatFormFieldModule
  ],
  exports: [
    SelectSubcategoryDirective // optional if used outside
  ]
})
export class UserModule { }
