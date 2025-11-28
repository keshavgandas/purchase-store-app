import { Component, HostListener, OnInit, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'src/app/services/api.service';
import { Observable } from 'rxjs'; // 🌟 REQUIRED FOR CART 🌟
import { CartService } from 'src/app/services/cart.service'; // 🌟 REQUIRED FOR CART 🌟

interface UserProfile {
  FirstName: string;
  LastName: string;
  Email: string;
  PhoneNumber: string;
  Address: string;
  RoleId?: number | null;
}

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  isLoggedIn = false;
  userName = '';

  profile: UserProfile | null = null;
  profileLoading = false;

  // 🌟 NEW: Cart Observable 🌟
  cartItemCount$!: Observable<number>;

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private api: ApiService,
    private modalService: NgbModal,
    private cartService: CartService // 🌟 INJECT CART SERVICE 🌟
  ) {}

  ngOnInit(): void {
    this.checkAuth();
    // 🌟 NEW: Initialize cart observable 🌟
    this.cartItemCount$ = this.cartService.cartCount$;
  }

  private checkAuth(): void {
    const token = localStorage.getItem('token');

    if (token) {
      this.isLoggedIn = true;
      this.userName = this.getNameFromToken(token) || 'Admin';
    } else {
      this.isLoggedIn = false;
      this.userName = '';
    }
  }

  private getNameFromToken(token: string): string | null {
    try {
      const payloadPart = token.split('.')[1];
      const payloadJson = atob(payloadPart);
      const payload = JSON.parse(payloadJson);

      const nameIdKey = Object.keys(payload)
        .find(k => k.toLowerCase().includes('nameidentifier'));
      if (nameIdKey) {
        return payload[nameIdKey];
      }

      const emailKey = Object.keys(payload)
        .find(k => k.toLowerCase().includes('emailaddress'));
      if (emailKey) {
        const email: string = payload[emailKey];
        return email.split('@')[0];
      }

      return (
        payload.unique_name ||
        payload.name ||
        payload.email ||
        null
      );
    } catch (e) {
      console.warn('Unable to parse token payload', e);
      return null;
    }
  }

  @HostListener('window:storage', ['$event'])
  onStorageChange(event: StorageEvent) {
    if (event.key === 'token') {
      this.checkAuth();
    }
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    this.isLoggedIn = false;
    this.userName = '';

    this.toastr.success('Logged out successfully');
    this.router.navigate(['/admin/login']);
  }

  // "My Profile" click handler
  openProfile(modalTpl: TemplateRef<any>, event?: MouseEvent) {
    if (event) {
      event.preventDefault(); 
    }

    this.profileLoading = true;
    this.profile = null;

    this.api.getProfile().subscribe({
      next: (resp) => {
        this.profileLoading = false;
        if (resp?.Success && resp.Result) {
          this.profile = resp.Result as UserProfile;
          this.modalService.open(modalTpl, { centered: true, size: 'md' });
        } else {
          this.toastr.error('Unable to load profile');
        }
      },
      error: (err) => {
        this.profileLoading = false;
        console.error(err);
        this.toastr.error('Unable to load profile');
      }
    });
  }
}