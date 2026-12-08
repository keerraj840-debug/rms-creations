import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';

export interface ShopProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  categoryId?: number;
  image: string;
  images: string[];
  badge?: string;
  inStock: boolean;
}

export function isWithinDateWindow(fromDate?: string | null, toDate?: string | null): boolean {
  if (!fromDate && !toDate) return true;
  const todayStr = new Date().toISOString().slice(0, 10);
  if (fromDate && todayStr < fromDate) return false;
  if (toDate && todayStr > toDate) return false;
  return true;
}

@Injectable({ providedIn: 'root' })
export class StorefrontCatalogService {
  private readonly db = inject(SupabaseService);

  async available(): Promise<ShopProduct[]> {
    const [products, categories] = await Promise.all([
      this.db.from('products').select('id,name,description,images,category_id,price,selling_price,badge,from_date,to_date').eq('is_active', true).order('id', { ascending: false }),
      this.db.from('categories').select('id,name,from_date,to_date').eq('is_active', true)
    ]);
    if (products.error || categories.error) throw new Error('Catalog unavailable');
    const active = new Map<number, string>();
    for (const row of categories.data ?? []) {
      if (isWithinDateWindow(row.from_date, row.to_date)) active.set(Number(row.id), row.name);
    }
    const available: ShopProduct[] = [];
    for (const row of products.data ?? []) {
      const category = active.get(Number(row.category_id));
      const price = Number(row.selling_price) || Number(row.price);
      if (!(price > 0) || (row.category_id && !category) || !isWithinDateWindow(row.from_date, row.to_date)) continue;
      const images: string[] = Array.isArray(row.images) ? row.images : [];
      available.push({
        id: Number(row.id), name: row.name, description: row.description || '', price,
        originalPrice: Number(row.price) > price ? Number(row.price) : undefined,
        category: category || 'Gift Hamper', categoryId: row.category_id,
        image: images[0] || 'assets/logo.png', images, badge: row.badge, inStock: true
      });
    }
    return available;
  }
}
