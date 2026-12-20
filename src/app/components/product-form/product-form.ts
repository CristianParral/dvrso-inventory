import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../services/inventory';
import { SkateProduct } from '../../models/skate-product.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductForm {
  private inventoryService = inject(InventoryService);

  name = '';
  category = 'Decks';
  sku = '';
  specs = '';
  manufacturer = '';
  unitCost: number | null = null;
  price: number | null = null;
  stock: number | null = null;
  minStockAlert = 5;

  saving = false;
  statusMessage = '';
  errorMessage = '';

  async onSubmit() {
    this.errorMessage = '';
    this.statusMessage = '';

    if (!this.name.trim() || this.price === null || this.stock === null) {
      this.errorMessage = 'Completa nombre, precio retail y stock.';
      return;
    }

    const newProduct: Omit<SkateProduct, 'id'> = {
      name: this.name.trim(),
      category: this.category,
      sku: this.sku.trim(),
      specs: this.specs.trim(),
      manufacturer: this.manufacturer.trim(),
      unitCost: Number(this.unitCost ?? 0),
      retailPrice: Number(this.price),
      stock: Number(this.stock),
      minStockAlert: Number(this.minStockAlert ?? 5),
      updatedAt: new Date().toISOString()
    };

    try {
      this.saving = true;
      await this.inventoryService.addProduct(newProduct);

      this.name = '';
      this.sku = '';
      this.specs = '';
      this.manufacturer = '';
      this.unitCost = null;
      this.price = null;
      this.stock = null;
      this.statusMessage = 'Guardado en Firestore.';
    } catch (err: any) {
      console.error('Error al guardar en Firestore:', err);
      this.errorMessage = err?.message || 'No se pudo guardar en Firestore.';
    } finally {
      this.saving = false;
    }
  }
}