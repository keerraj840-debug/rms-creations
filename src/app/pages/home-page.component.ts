import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteLayoutComponent } from '../shared/site-layout.component';
import { SeoService } from '../shared/seo.service';
import { StorefrontCatalogService, ShopProduct } from '../services/storefront-catalog.service';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SiteLayoutComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css'
})
export class HomePageComponent implements OnInit {
  private readonly catalog = inject(StorefrontCatalogService);
  private readonly seo = inject(SeoService);
  readonly trailingPrice = /\s*\(₹[\d,]+\)$/;
  readonly photo = 'assets/gallery/chocolate-hamper.jpeg';
  readonly products = signal<ShopProduct[]>([]);
  readonly state = signal<'loading' | 'ready' | 'failed'>('loading');
  readonly bulkUrl = 'https://wa.me/919284905118?text=' + encodeURIComponent(
    'Hi RMS Creations! I’m planning a bulk gift order.\nQuantity: \nBudget per hamper: ₹\nEvent date: '
  );

  readonly featured = computed(() => this.products().find(p => p.images.includes(this.photo)));
  readonly selection = computed(() => {
    const otherGifts = this.products().filter(p => p !== this.featured());
    return (otherGifts.length ? otherGifts : this.products()).slice(0, 6);
  });

  ngOnInit() {
    this.seo.setPageMetadata({ title: 'Gift hampers from Navi Mumbai | RMS Creations',
      description: 'Browse our gift hampers, see what’s inside, or choose the items for your own box.', slug: '' });
    void this.load();
  }

  async load() {
    this.state.set('loading');
    try {
      this.products.set(await this.catalog.available());
      this.state.set('ready');
    } catch {
      this.state.set('failed');
    }
  }
}
