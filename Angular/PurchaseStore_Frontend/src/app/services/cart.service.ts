// src/app/services/cart.service.ts

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from './api.service'; 
import { environment } from 'src/environments/environment'; // 👈 Import environment

// Interface for Type Safety
export interface CartItem {
  Id: number;          // ProductId
  CartItemId: number;  // Primary Key from DB
  ProductName: string;
  UnitPrice: number;
  quantity: number;
  ImageURL?: string;
  ImageData?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  
  // State Management
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();

  public cartCount$ = new BehaviorSubject<number>(0);
  public cartSubtotal$ = new BehaviorSubject<number>(0);

  // 🌟 FIX: Use Environment Variable instead of hardcoded string 🌟
  // Assuming environment.api is "http://localhost:7173/api/"
  private url = environment.api; 

  constructor(
    private http: HttpClient, 
    private toastr: ToastrService,
    private api: ApiService 
  ) {
    this.loadCart();
  }

  // --- 1. Load Cart ---
  loadCart() {
    const token = localStorage.getItem('token');
    if (!token) return;

    // 🌟 URL Change: `${this.url}Cart/my-cart`
    this.http.get<any[]>(`${this.url}Cart/my-cart`).subscribe({
      next: (data) => {
        const mappedItems: CartItem[] = data.map(item => ({
          Id: item.ProductId,
          CartItemId: item.CartItemId,
          ProductName: item.ProductName,
          UnitPrice: item.UnitPrice,
          quantity: item.Quantity,
          ImageURL: item.ImageURL,
          ImageData: item.ImageData
        }));

        this.updateState(mappedItems);
      },
      error: (err) => {
        console.error('Cart load error', err);
      }
    });
  }

  // --- 2. Add Item ---
  addToCart(product: any) {
    const pId = product.Id || product.ProductId;
    const payload = { ProductId: pId };

    // 🌟 URL Change: `${this.url}Cart/add`
    this.http.post(`${this.url}Cart/add`, payload).subscribe({
      next: (res: any) => {
        this.toastr.success('Cart updated');
        this.loadCart();
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Login required to add items');
      }
    });
  }

  // --- 3. Decrease Quantity ---
  decreaseQty(product: any) {
    const pId = product.Id || product.ProductId;
    const payload = { ProductId: pId };

    // 🌟 URL Change: `${this.url}Cart/decrease-qty`
    this.http.post(`${this.url}Cart/decrease-qty`, payload).subscribe({
      next: (res: any) => {
        this.toastr.info('Quantity updated');
        this.loadCart();
      },
      error: (err) => {
        this.toastr.error('Error updating cart');
      }
    });
  }

  // --- 4. Remove Full Item ---
  removeItem(productId: number) {
     // Backend pe delete endpoint agar banaya hai to wo call karo
     // Filhal decreaseQty loop ya specific endpoint use kar sakte hain
     // Humare backend code me shayad humne delete endpoint abhi 'decrease-qty' logic se handle kiya tha (0 hone pe delete)
     // Agar specific delete chahiye to API me endpoint banana padega.
     // Abhi ke liye decrease logic hi use karte hain jo 0 pe delete kar deta hai.
  }

  // --- Helper: State Update ---
  private updateState(items: CartItem[]) {
    this.cartItemsSubject.next(items);
    
    const count = items.reduce((acc, i) => acc + i.quantity, 0);
    this.cartCount$.next(count);

    const total = items.reduce((acc, i) => acc + (i.quantity * i.UnitPrice), 0);
    this.cartSubtotal$.next(total);
  }

  // --- Helper: Image Source ---
  getImageSrc(item: any): string {
    // 1. Base64 check
    if (item.ImageData) {
      if ((item.ImageData + '').startsWith('data:')) return item.ImageData;
      return 'data:image/png;base64,' + item.ImageData;
    }

    // 2. URL check (Dynamic Root)
    if (item.ImageURL) {
      if(!item.ImageURL.startsWith('http')) {
           // Logic: Agar environment.api "http://localhost:7173/api/" hai
           // To hume "api/" hata ke "images/" jodna hai.
           const rootUrl = this.url.replace('/api/', '/'); 
           return `${rootUrl}images/products/${item.ImageURL}`;
      }
      return item.ImageURL;
    }

    return 'assets/images/fallback.png';
  }
}