// src/app/components/user/pages/cart/cart.component.ts

import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CartService, CartItem } from 'src/app/services/cart.service';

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

  constructor(public cartService: CartService) {} 

  ngOnInit(): void {
    // Page load hote hi fresh data mango API se
    this.cartService.loadCart();

    this.cartItems$ = this.cartService.cartItems$;
    this.cartSubtotal$ = this.cartService.cartSubtotal$;

    this.totalAmount$ = this.cartSubtotal$.pipe(
      map(subtotal => {
        this.taxesAndCharges = subtotal * 0.09;
        return subtotal + this.taxesAndCharges;
      })
    );
  }

  getImageSrc(item: any): string {
    return this.cartService.getImageSrc(item);
  }

  // --- UPDATE: Call API Methods ---
  
  decrementQuantity(item: CartItem): void {
    // Service ka naya method call karo
    this.cartService.decreaseQty(item);
  }

  incrementQuantity(item: CartItem): void {
    // AddToCart hi backend par +1 karta hai
    this.cartService.addToCart(item);
  }
}