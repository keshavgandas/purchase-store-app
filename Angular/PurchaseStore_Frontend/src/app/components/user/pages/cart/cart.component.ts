// src/app/components/user/pages/cart/cart.component.ts

import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CartService } from 'src/app/services/cart.service';

interface CartItem {
  Id: number;
  ProductName: string;
  UnitPrice: number;
  quantity: number;
  // 🌟 FIX: Added image data properties for local type safety 🌟
  ImageURL?: string;
  ImageData?: string;
}

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {
  cartItems$!: Observable<CartItem[]>;
  cartSubtotal$!: Observable<number>;

  taxesAndCharges: number = 0;
  totalAmount$!: Observable<number>;

  constructor(public cartService: CartService) {} // CartService is injected

  ngOnInit(): void {
    this.cartItems$ = this.cartService.cartItems$;
    this.cartSubtotal$ = this.cartService.cartSubtotal$;

    // 🚀 Apply 9% GST dynamically
    this.totalAmount$ = this.cartSubtotal$.pipe(
      map(subtotal => {
        this.taxesAndCharges = subtotal * 0.09;
        return subtotal + this.taxesAndCharges;
      })
    );
  }

  // 🌟 FIX: Call the service's centralized image function 🌟
  getImageSrc(item: any): string {
    return this.cartService.getImageSrc(item);
  }

  decrementQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.Id, item.quantity - 1);
  }

  incrementQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.Id, item.quantity + 1);
  }
}