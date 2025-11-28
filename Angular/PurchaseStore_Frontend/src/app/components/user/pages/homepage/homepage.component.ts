// src/app/components/user/pages/homepage/homepage.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription, Observable } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { PageEvent } from '@angular/material/paginator';
import { CartService } from 'src/app/services/cart.service';

@Component({
  selector: 'app-homepage',
  templateUrl: './homepage.component.html',
  styleUrls: ['./homepage.component.scss']
})
export class HomepageComponent implements OnInit, OnDestroy {
  products: any[] = [];
  filteredProducts: any[] = [];
  pagedProducts: any[] = [];
  loading = false;

  cartItemCount$!: Observable<number>;
  cartSubtotal$!: Observable<number>;

  pageSize = 12;
  pageIndex = 0;
  pageSizeOptions = [8, 12, 24];

  private subQuery!: Subscription;
  private lastSubParam: number | null = null;

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private cartService: CartService 
  ) {}

  ngOnInit(): void {
    this.cartItemCount$ = this.cartService.cartCount$;
    this.cartSubtotal$ = this.cartService.cartSubtotal$;

    this.subQuery = this.route.queryParams.subscribe(params => {
      const sub = params['sub'];
      this.lastSubParam = sub != null ? +sub : null;
      this.applySubCategoryFilter(this.lastSubParam);
    });

    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.subQuery?.unsubscribe();
  }

  loadProducts() {
    this.loading = true;
    this.api.getProducts().subscribe({
      next: (resp: any) => {
        this.loading = false;
        if (resp && resp.Success) {
          this.products = resp.Result || [];
        } else {
          this.products = [];
        }
        this.applySubCategoryFilter(this.lastSubParam);
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
        this.toastr.error('Unable to load products');
        this.products = [];
        this.applySubCategoryFilter(null);
      }
    });
  }

  applySubCategoryFilter(subCatId: number | null) {
    if (subCatId) {
      this.filteredProducts = this.products.filter(p => Number(p.SubCatId) === Number(subCatId));
    } else {
      this.filteredProducts = [...this.products];
    }
    this.pageIndex = 0;
    this.updatePagedProducts();
  }

  updatePagedProducts() {
    const start = this.pageIndex * this.pageSize;
    this.pagedProducts = this.filteredProducts.slice(start, start + this.pageSize);
  }

  onPageChange(event: PageEvent | any) {
    this.pageIndex = event.pageIndex ?? 0;
    this.pageSize = event.pageSize ?? this.pageSize;
    this.updatePagedProducts();
    window.scrollTo({ top: 150, behavior: 'smooth' });
  }

  getImageSrc(p: any) {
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

  addToCart(p: any) {
    this.cartService.addToCart(p);
  }

  trackById(index: number, item: any) {
    return item?.Id ?? index;
  }
}