import { Component, OnInit } from '@angular/core';
import { OwlOptions } from 'ngx-owl-carousel-o';
import { takeUntil } from 'rxjs';
import { DestroyService } from 'src/app/shared/services/destroy.service';
import { environment } from '../../../../environments/environment';
import { CartType } from '../../../../types/cart.type';
import { DefaultResponseType } from '../../../../types/default-response.type';
import { ProductType } from '../../../../types/product.type';
import { CartService } from '../../../shared/services/cart.service';
import { ProductService } from '../../../shared/services/product.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
  providers: [DestroyService],
})
export class CartComponent implements OnInit {
  extraProducts: ProductType[] = [];

  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    margin: 24,
    dots: false,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1,
      },
      400: {
        items: 2,
      },
      740: {
        items: 3,
      },
      940: {
        items: 4,
      },
    },
    nav: false,
  };
  cart: CartType | null = null;
  serverStaticPath = environment.serverStaticPath;
  totalAmount: number = 0;
  totalCount: number = 0;

  calculateTotal() {
    this.totalAmount = 0;
    this.totalCount = 0;
    if (this.cart) {
      this.cart.items.forEach((item) => {
        this.totalAmount += item.quantity * item.product.price;
        this.totalCount += item.quantity;
      });
    }
  }

  updateCount(id: string, count: number) {
    if (this.cart) {
      this.cartService
        .updateCart(id, count)
        .pipe(takeUntil(this.destroy$))
        .subscribe((data: CartType | DefaultResponseType) => {
          if ((data as DefaultResponseType).error !== undefined) {
            throw new Error((data as DefaultResponseType).message);
          }
          this.cart = data as CartType;
          this.calculateTotal();
        });
    }
  }

  private getBestProducts() {
    this.productService
      .getBestProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: ProductType[]) => {
        this.extraProducts = data;
      });
  }

  private getCart() {
    this.cartService
      .getCart()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }
        this.cart = data as CartType;
        this.calculateTotal();
      });
  }

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private readonly destroy$: DestroyService
  ) {}

  ngOnInit(): void {
    this.getBestProducts();
    this.getCart();
  }
}
