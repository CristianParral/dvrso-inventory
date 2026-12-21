import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { InventoryService } from '../../services/inventory';
import { SkateProduct } from '../../models/skate-product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList {
  // Inject Firestore-backed inventory service
  private inventoryService = inject(InventoryService);

  // Convert Firestore stream into a Signal for deterministic template updates
  products = toSignal(
    this.inventoryService.getProducts().pipe(
      catchError((err) => {
        console.error('Firestore getProducts error:', err);
        return of([] as SkateProduct[]);
      })
    ),
    { initialValue: [] as SkateProduct[] }
  );

  categories = ['All', 'Decks', 'Wheels', 'Trucks', 'Bearings', 'Apparel'];
  selectedCategory = signal<string>('All');
  searchTerm = signal<string>('');

  // Recompute filtered items whenever Firestore docs, category, or query changes
  filteredProducts = computed(() => {
    const list = this.products();
    const cat = this.selectedCategory().trim().toLowerCase();
    const term = this.searchTerm().trim().toLowerCase();

    return list.filter((p) => {
      const itemCat = String(p?.category ?? '').trim().toLowerCase();
      const matchesCat = cat === 'all' || itemCat === cat;

      const haystack = [p?.name, p?.sku, p?.specs, p?.manufacturer, p?.category]
        .map((v) => String(v ?? '').toLowerCase())
        .join(' ');

      const matchesSearch = !term || haystack.includes(term);
      return matchesCat && matchesSearch;
    });
  });

  onCategoryChange(cat: string) {
    this.selectedCategory.set(cat);
  }

  onSearchChange(value: string) {
    this.searchTerm.set(value);
  }

  changeStock(product: SkateProduct, delta: number) {
    if (!product?.id) return;
    const nextStock = Math.max(0, Number(product.stock ?? 0) + delta);
    this.inventoryService.updateStock(product.id, nextStock);
  }

  removeProduct(product: SkateProduct) {
    if (!product?.id) return;
    if (confirm(`Delete "${product.name}" from inventory?`)) {
      this.inventoryService.deleteProduct(product.id);
    }
  }
}
