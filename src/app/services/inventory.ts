import { Injectable, EnvironmentInjector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { SkateProduct } from '../models/skate-product.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private firestore = inject(Firestore);
  private envInjector = inject(EnvironmentInjector);

  getProducts(): Observable<SkateProduct[]> {
    return new Observable<SkateProduct[]>((subscriber) => {
      let unsubscribe: (() => void) | undefined;

      runInInjectionContext(this.envInjector, () => {
        const productsRef = collection(this.firestore, 'products');
        unsubscribe = onSnapshot(
          productsRef,
          (snapshot) => {
            const items: SkateProduct[] = snapshot.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<SkateProduct, 'id'>)
            }));

            items.sort((a, b) =>
              (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')
            );

            subscriber.next(items);
          },
          (error) => {
            subscriber.error(error);
          }
        );
      });

      return () => {
        if (unsubscribe) {
          unsubscribe();
        }
      };
    });
  }

  addProduct(product: Omit<SkateProduct, 'id'>) {
    return runInInjectionContext(this.envInjector, () => {
      const productsRef = collection(this.firestore, 'products');
      return addDoc(productsRef, {
        ...product,
        updatedAt: new Date().toISOString()
      });
    });
  }

  updateStock(id: string, newStock: number) {
    return runInInjectionContext(this.envInjector, () => {
      const productDoc = doc(this.firestore, `products/${id}`);
      return updateDoc(productDoc, {
        stock: Math.max(0, newStock),
        updatedAt: new Date().toISOString()
      });
    });
  }

  deleteProduct(id: string) {
    return runInInjectionContext(this.envInjector, () => {
      const productDoc = doc(this.firestore, `products/${id}`);
      return deleteDoc(productDoc);
    });
  }
}