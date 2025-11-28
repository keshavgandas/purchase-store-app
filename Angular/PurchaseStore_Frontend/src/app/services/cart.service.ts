// src/app/services/cart.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';

interface CartItem {
  Id: number;
  ProductName: string;
  UnitPrice: number;
  quantity: number;
  // 🌟 FIX: Added image data properties to the CartItem interface 🌟
  ImageURL?: string;
  ImageData?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItemsSubject: BehaviorSubject<CartItem[]>;
  public cartItems$: Observable<CartItem[]>;
  public cartCount$: Observable<number>;
  public cartSubtotal$: Observable<number>;

  constructor(private toastr: ToastrService) {
    const initialCart = this.loadCartFromStorage();
    this.cartItemsSubject = new BehaviorSubject<CartItem[]>(initialCart);
    this.cartItems$ = this.cartItemsSubject.asObservable();

    this.cartCount$ = this.cartItems$.pipe(
      map(items => items.reduce((count, item) => count + item.quantity, 0))
    );

    this.cartSubtotal$ = this.cartItems$.pipe(
      map(items => items.reduce((total, item) => total + (item.UnitPrice * item.quantity), 0))
    );
  }
  
  // 🌟 FIX: Added Reusable Image Logic (Exact code from homepage) 🌟
  getImageSrc(p: any): string {
    if (p.ImageData) {
      if ((p.ImageData + '').startsWith('data:')) return p.ImageData;
      return 'data:image/png;base64,' + p.ImageData;
    }
    if (p.ImageURL) {
      const fn = (p.ImageURL + '').split(/\\|\//).pop();
      return `http://localhost:7173/images/products/${fn}`;
    }
    return 'assets/images/fallback.png';
  }

  // --- STORAGE METHODS (for persistence across sessions) ---
  private saveCartToStorage(items: CartItem[]): void {
    try {
      localStorage.setItem('user_cart', JSON.stringify(items));
    } catch (e) {
      console.error('Error saving cart to local storage', e);
    }
  }

  private loadCartFromStorage(): CartItem[] {
    try {
      const cartJson = localStorage.getItem('user_cart');
      return cartJson ? JSON.parse(cartJson) : [];
    } catch (e) {
      console.error('Error loading cart from local storage', e);
      return [];
    }
  }

  // --- CART MANIPULATION METHODS ---
  addToCart(product: any): void {
    const currentItems = this.cartItemsSubject.getValue();
    const existingItemIndex = currentItems.findIndex(item => item.Id === product.Id);

    if (existingItemIndex > -1) {
      currentItems[existingItemIndex].quantity += 1;
      this.toastr.info(`Added another ${product.ProductName}`);
    } else {
      currentItems.push({
        Id: product.Id,
        ProductName: product.ProductName,
        UnitPrice: product.UnitPrice || 0,
        quantity: 1,
        // 🌟 FIX: Include Image properties from the product object 🌟
        ImageURL: product.ImageURL,
        ImageData: product.ImageData
      });
      this.toastr.success(`${product.ProductName} added to cart`);
    }

    this.cartItemsSubject.next(currentItems);
    this.saveCartToStorage(currentItems);
  }

  // Placeholder for advanced cart controls:
  updateQuantity(itemId: number, newQuantity: number): void {
    let currentItems = this.cartItemsSubject.getValue();
    const item = currentItems.find(i => i.Id === itemId);

    if (item) {
      if (newQuantity <= 0) {
        this.toastr.warning(`${item.ProductName} removed from cart.`);
        currentItems = currentItems.filter(i => i.Id !== itemId);
      } else {
        item.quantity = newQuantity;
      }
      this.cartItemsSubject.next(currentItems);
      this.saveCartToStorage(currentItems);
    }
  }
}