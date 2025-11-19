import { Directive, Input, HostListener } from '@angular/core';
import { Router } from '@angular/router';

@Directive({
  selector: '[appSelectSubcategory]'
})
export class SelectSubcategoryDirective {
  @Input('appSelectSubcategory') subCatId!: number | string;

  constructor(private router: Router) {}

  @HostListener('click', ['$event'])
  onClick(event: Event) {
    event.preventDefault();
    // Navigate to /home (because UserModule is mounted at root '')
    this.router.navigate(['/home'], { queryParams: { sub: this.subCatId } })
      .catch(err => console.error('Navigation failed', err));
  }
}
