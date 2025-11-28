// src/app/components/user/user.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';

// Your Material Imports (many are already here, ensuring coverage)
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
import { UserFooterComponent } from './shared/user-footer/user-footer.component';
import { MenubarComponent } from './pages/menubar/menubar.component';
import { MaterialModule } from 'src/app/material.module';
import { SelectSubcategoryDirective } from 'src/app/directives/select-subcategory.directive';
import { SharedModule } from '../shared/shared.module';
import { CartComponent } from './pages/cart/cart.component'; // 🌟 Added CartComponent Import 🌟

@NgModule({
  declarations: [
    UserLayoutComponent,
    UserFooterComponent,
    MenubarComponent,
    HomepageComponent,
    SelectSubcategoryDirective,
    CartComponent // 🌟 FIX: Declaring CartComponent 🌟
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
    MatFormFieldModule,
    SharedModule
  ],
  exports: [
    SelectSubcategoryDirective
  ]
})
export class UserModule { }