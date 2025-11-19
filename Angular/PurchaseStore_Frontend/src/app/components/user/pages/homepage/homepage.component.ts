import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { ToastrService } from 'ngx-toastr';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-homepage',
  templateUrl: './homepage.component.html',
  styleUrls: ['./homepage.component.scss']
})
export class HomepageComponent implements OnInit, OnDestroy {
  products: any[] = [];            // all products returned by API
  filteredProducts: any[] = [];    // after applying subcategory filter / search
  pagedProducts: any[] = [];       // current page slice shown in grid
  loading = false;

  // pagination
  pageSize = 12;
  pageIndex = 0;
  pageSizeOptions = [8, 12, 24];

  // subscriptions
  private subQuery!: Subscription;
  private lastSubParam: number | null = null;

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    // 1) subscribe to query params changes (subcategory selection)
    this.subQuery = this.route.queryParams.subscribe(params => {
      const sub = params['sub'];
      // store last sub param so when products load we can apply it
      this.lastSubParam = sub != null ? +sub : null;
      // if products already loaded, apply filter; otherwise loadProducts() will apply later
      this.applySubCategoryFilter(this.lastSubParam);
    });

    // 2) load products once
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
        // apply last requested subcategory (if any)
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

  // applies subcategory filter (null => no filter)
  applySubCategoryFilter(subCatId: number | null) {
    if (subCatId) {
      this.filteredProducts = this.products.filter(p => Number(p.SubCatId) === Number(subCatId));
    } else {
      this.filteredProducts = [...this.products];
    }
    // reset paging and update page slice
    this.pageIndex = 0;
    this.updatePagedProducts();
  }

  updatePagedProducts() {
    const start = this.pageIndex * this.pageSize;
    this.pagedProducts = this.filteredProducts.slice(start, start + this.pageSize);
  }

  // paginator event from template
  onPageChange(event: PageEvent | any) {
    // support both PageEvent and simple event
    this.pageIndex = event.pageIndex ?? 0;
    this.pageSize = event.pageSize ?? this.pageSize;
    this.updatePagedProducts();
    // scroll to top of product grid on page change (optional)
    window.scrollTo({ top: 150, behavior: 'smooth' });
  }

  // image helper - handle base64 or filesystem path
  getImageSrc(p: any) {
    if (p.ImageData) {
      if ((p.ImageData + '').startsWith('data:')) return p.ImageData;
      return 'data:image/png;base64,' + p.ImageData;
    }
    if (p.ImageURL) {
      const fn = (p.ImageURL + '').split(/\\|\//).pop();
      // your backend should serve images under /images/products/<filename>
      return `http://localhost:7173/images/products/${fn}`;
    }
    return 'assets/images/fallback.png';
  }

  addToCart(p: any) {
    // placeholder: wire your cart service here
    console.log('Add to cart', p);
    this.toastr.success(`${p.ProductName} added to cart (demo)`);
  }

  trackById(index: number, item: any) {
    return item?.Id ?? index;
  }
}
