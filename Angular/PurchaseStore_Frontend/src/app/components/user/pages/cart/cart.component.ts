import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CartService, CartItem } from 'src/app/services/cart.service';
import { HttpClient } from '@angular/common/http'; 
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';

declare var Razorpay: any;

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {
  cartItems$!: Observable<CartItem[]>;
  cartSubtotal$!: Observable<number>;
  totalAmount$!: Observable<number>;
  
  taxesAndCharges: number = 0;
  finalAmount: number = 0; // Checkout ke liye total amount hold karne ke liye

  private apiUrl = environment.api;

  constructor(
    public cartService: CartService,
    private http: HttpClient,
    private toastr: ToastrService,
    private router: Router
  ) {} 

  ngOnInit(): void {
    // Data load
    this.cartService.loadCart();

    this.cartItems$ = this.cartService.cartItems$;
    this.cartSubtotal$ = this.cartService.cartSubtotal$;

    this.totalAmount$ = this.cartSubtotal$.pipe(
      map(subtotal => {
        this.taxesAndCharges = subtotal * 0.09;
        const total = subtotal + this.taxesAndCharges;
        this.finalAmount = total; // Store for checkout
        return total;
      })
    );
  }

  getImageSrc(item: any): string {
    return this.cartService.getImageSrc(item);
  }

  decrementQuantity(item: CartItem): void {
    this.cartService.decreaseQty(item);
  }

  incrementQuantity(item: CartItem): void {
    this.cartService.addToCart(item);
  }

  // --- CHECKOUT FLOW STARTS HERE ---

  checkout() {
    if (this.finalAmount <= 0) {
      this.toastr.error('Cart is empty!');
      return;
    }

    // 1. Backend se Order ID Create 
    const payload = { Amount: this.finalAmount };
    
    this.http.post(`${this.apiUrl}Payment/create-order`, payload).subscribe({
      next: (res: any) => {
        // Success: Order ID mil gayi, Razorpay popup open
        console.log('Order Created:', res);
        this.openRazorpay(res.orderId, res.key);
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to initiate payment');
      }
    });
  }

  openRazorpay(orderId: string, keyId: string) {
    const options = {
      "key": keyId, // Backend se aayi hui Key ID
      "amount": (this.finalAmount * 100).toString(), // Amount paise mein
      "currency": "INR",
      "name": "PerkMinds Store",
      "description": "Food Order Payment",
      "image": "assets/images/logo.png",
      "order_id": orderId, // Backend Order ID
      "handler": (response: any) => {
        // 2. Payment Success hone par ye function chalega
        this.verifyPayment(response);
      },
      "prefill": {
        "name": "Rathi Tech User", 
        "email": "user@rathitech.me",
        "contact": "9876543210"
      },
      "theme": {
        "color": "#4877F0"
      }
    };

    const rzp1 = new Razorpay(options);
    rzp1.on('payment.failed', (response: any) => {
      this.toastr.error('Payment Failed');
      console.error(response.error);
    });
    
    rzp1.open();
  }

  verifyPayment(response: any) {
    const payload = {
      RazorpayOrderId: response.razorpay_order_id,
      RazorpayPaymentId: response.razorpay_payment_id,
      RazorpaySignature: response.razorpay_signature
    };

    // 3. Backend pe Signature Verify
    this.http.post(`${this.apiUrl}Payment/verify-payment`, payload).subscribe({
      next: (res: any) => {
        if(res.status === 'Success') {
           this.toastr.success('Order Placed Successfully!');
           
           // TODO: Cart empty karo (Agar backend automatic nahi kar raha)
           // this.cartService.loadCart(); 
           
           // Redirect to Home or Order History
           this.router.navigate(['/home']);
        }
      },
      error: (err) => {
        this.toastr.error('Payment Verification Failed');
      }
    });
  }
}