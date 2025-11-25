import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminLayoutComponent } from './pages/admin-layout/admin-layout.component';
import { AdminFooterComponent } from './shared/admin-footer/admin-footer.component';
import { MaterialModule } from 'src/app/material.module';
import { LoginSignupComponent } from './pages/login-signup/login-signup.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RoleComponent } from './pages/role/role.component';
import { UsersComponent } from './pages/users/users.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProductComponent } from './pages/product/product.component';


@NgModule({
  declarations: [
    AdminLayoutComponent,
    AdminFooterComponent,
    LoginSignupComponent,
    RoleComponent,
    UsersComponent,
    DashboardComponent,
    ProductComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    NgMultiSelectDropDownModule,
    SharedModule                 // ✅ gives admin the header
  ]
})
export class AdminModule { }
