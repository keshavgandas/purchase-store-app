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
}

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {
  cartItems$!: Observable<CartItem[]>;
  cartSubtotal$!: Observable<number>;

  taxesAndCharges: number = 0;   // <-- Dynamic GST
  totalAmount$!: Observable<number>;

  constructor(public cartService: CartService) {}

  ngOnInit(): void {
    this.cartItems$ = this.cartService.cartItems$;
    this.cartSubtotal$ = this.cartService.cartSubtotal$;

    // 🚀 Apply 9% GST dynamically
    this.totalAmount$ = this.cartSubtotal$.pipe(
      map(subtotal => {
        this.taxesAndCharges = subtotal * 0.09;   // 9% GST
        return subtotal + this.taxesAndCharges;
      })
    );
  }

  getImageSrc(item: any): string {
    return 'assets/images/fallback.png';
  }

  decrementQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.Id, item.quantity - 1);
  }

  incrementQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.Id, item.quantity + 1);
  }
}
