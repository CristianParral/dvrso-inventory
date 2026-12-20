import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { InventoryService } from '../../services/inventory';
import { SkateProduct } from '../../models/skate-product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {
  private inventoryService = inject(InventoryService);

  private products$: Observable<SkateProduct[]> = this.inventoryService.getProducts();
  private categorySubject = new BehaviorSubject<string>('All');
  private searchSubject = new BehaviorSubject<string>('');

  categories = ['All', 'Decks', 'Wheels', 'Trucks', 'Bearings', 'Apparel'];
  selectedCategory = 'All';
  searchTerm = '';

  filteredProducts$!: Observable<SkateProduct[]>;

  ngOnInit() {
    this.filteredProducts$ = combineLatest([
      this.products$,
      this.categorySubject.asObservable(),
      this.searchSubject.asObservable()
    ]).pipe(
      map(([products, category, rawSearch]) => {
        const term = rawSearch.trim().toLowerCase();
        const catNormalized = category.trim().toLowerCase();

        return products.filter(p => {
          const itemCat = (p.category ?? '').trim().toLowerCase();
          const matchesCat = catNormalized === 'all' || itemCat === catNormalized;

          const matchesSearch =
            !term ||
            (p.name ?? '').toLowerCase().includes(term) ||
            (p.sku ?? '').toLowerCase().includes(term) ||
            (p.specs ?? '').toLowerCase().includes(term) ||
            (p.manufacturer ?? '').toLowerCase().includes(term);

          return matchesCat && matchesSearch;
        });
      })
    );
  }

  onCategoryChange(cat: string) {
    this.selectedCategory = cat;
    this.categorySubject.next(cat);
  }

  onSearchChange(value: string) {
    this.searchTerm = value;
    this.searchSubject.next(value);
  }

  changeStock(product: SkateProduct, delta: number) {
    if (!product.id) return;
    const nextStock = Math.max(0, (product.stock ?? 0) + delta);
    this.inventoryService.updateStock(product.id, nextStock);
  }

  removeProduct(product: SkateProduct) {
    if (!product.id) return;
    if (confirm(`Delete "${product.name}" from inventory?`)) {
      this.inventoryService.deleteProduct(product.id);
    }
  }
}
