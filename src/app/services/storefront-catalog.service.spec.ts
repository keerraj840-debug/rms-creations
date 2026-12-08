import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { StorefrontCatalogService } from './storefront-catalog.service';
import { SupabaseService } from './supabase.service';

describe('StorefrontCatalogService', () => {
  function catalog(categoryError: boolean) {
    const from = vi.fn((table: string) => ({
      select: () => ({
        eq: () => table === 'products'
          ? { order: async () => ({ data: [], error: null }) }
          : Promise.resolve({ data: categoryError ? null : [], error: categoryError ? { message: 'Unavailable' } : null })
      })
    }));
    TestBed.configureTestingModule({ providers: [{ provide: SupabaseService, useValue: { from } }] });
    return TestBed.inject(StorefrontCatalogService);
  }

  it('reports a category request failure even when the product response is empty', async () => {
    await expect(catalog(true).available()).rejects.toThrow();
  });

  it('returns an empty catalog when both requests succeed with no rows', async () => {
    await expect(catalog(false).available()).resolves.toEqual([]);
  });
});
