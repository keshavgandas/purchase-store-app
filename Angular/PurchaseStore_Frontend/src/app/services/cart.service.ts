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
        quantity: 1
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