// src/app/services/cart.service.ts

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from './api.service';
import { environment } from 'src/environments/environment';

export interface CartItem {
  Id: number;
  CartItemId: number;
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

  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();

  public cartCount$ = new BehaviorSubject<number>(0);
  public cartSubtotal$ = new BehaviorSubject<number>(0);

  private url = environment.api;

  constructor(
    private http: HttpClient,
    private toastr: ToastrService,
    private api: ApiService
  ) {
    this.loadCart();
  }

  loadCart() {
    const token = localStorage.getItem('token');
    if (!token) return;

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

  addToCart(product: any) {
    const pId = product.Id || product.ProductId;
    const payload = { ProductId: pId };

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

  decreaseQty(product: any) {
    const pId = product.Id || product.ProductId;
    const payload = { ProductId: pId };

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

  private updateState(items: CartItem[]) {
    this.cartItemsSubject.next(items);

    const count = items.reduce((acc, i) => acc + i.quantity, 0);
    this.cartCount$.next(count);

    const total = items.reduce((acc, i) => acc + (i.quantity * i.UnitPrice), 0);
    this.cartSubtotal$.next(total);
  }

  /**
   * UPDATED IMAGE SOURCE LOGIC
   * Extracts filename from absolute system paths like 'D:\...\pizza1.jpeg'
   * and maps them to standard web URLs.
   */
  // src/app/services/cart.service.ts

  getImageSrc(item: any): string {
    // 1. Check for Base64 data first
    if (item.ImageData) {
      return (item.ImageData + '').startsWith('data:') ? item.ImageData : 'data:image/png;base64,' + item.ImageData;
    }

    // 2. Process physical path into web URL
    if (item.ImageURL) {
      // Extracts "pizza1.jpeg" from the string "D:\perkminds\image\products\pizza1.jpeg"
      const fileName = (item.ImageURL + '').split(/\\|\//).pop();

      // Construct the URL: http://localhost:7173/images/products/pizza1.jpeg
      const rootUrl = this.url.replace('/api/', '/');
      return `${rootUrl}images/products/${fileName}`;
    }

    return 'assets/images/fallback.png';
  }
}