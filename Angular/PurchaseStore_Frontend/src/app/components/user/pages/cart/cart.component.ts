// src/app/components/user/pages/cart/cart.component.ts

import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators'; // 🌟 FIX: Added map import 🌟
import { CartService } from 'src/app/services/cart.service';

interface CartItem {
  Id: number;
  ProductName: string;
  UnitPrice: number;
  quantity: number;
}

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {
  cartItems$!: Observable<CartItem[]>;
  cartSubtotal$!: Observable<number>;
  
  taxesAndCharges: number = 63.90; 
  totalAmount$!: Observable<number>;

  constructor(public cartService: CartService) {}

  ngOnInit(): void {
    this.cartItems$ = this.cartService.cartItems$;
    this.cartSubtotal$ = this.cartService.cartSubtotal$;

    this.totalAmount$ = this.cartSubtotal$.pipe(
      map(subtotal => subtotal + this.taxesAndCharges) 
    );
  }
  
  getImageSrc(item: any): string {
    // Placeholder logic for image display
    return 'assets/images/fallback.png'; 
  }

  // Helper function to update quantity (requires CartService implementation)
  decrementQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.Id, item.quantity - 1);
  }

  // Helper function to update quantity (requires CartService implementation)
  incrementQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.Id, item.quantity + 1);
  }
}