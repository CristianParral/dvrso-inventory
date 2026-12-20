import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { map } from 'rxjs';
import { InventoryService } from '../../services/inventory';
import { SkateProduct } from '../../models/skate-product.model';
@Component({
  selector: 'app-stats-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats-bar.html',
  styleUrl: './stats-bar.css',
})
export class StatsBar {
  private inventoryService = inject(InventoryService);

  stats$ = this.inventoryService.getProducts().pipe(
    map((products: SkateProduct[]) => {
      const totalProducts = products.length;
      const totalUnits = products.reduce(
        (sum, p) => sum + (Number(p.stock) || 0),
        0
      );
      const totalValue = products.reduce(
        (sum, p) => sum + (Number(p.retailPrice) || 0) * (Number(p.stock) || 0),
        0
      );
      return { totalProducts, totalUnits, totalValue };
    })
  );
}