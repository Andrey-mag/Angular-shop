import { Component, OnInit } from '@angular/core';
import { takeUntil } from 'rxjs';
import { DestroyService } from 'src/app/shared/services/destroy.service';
import { environment } from '../../../../environments/environment';
import { CartType } from '../../../../types/cart.type';
import { DefaultResponseType } from '../../../../types/default-response.type';
import { FavoriteType } from '../../../../types/favorite.type';
import { CartService } from '../../../shared/services/cart.service';
import { FavoriteService } from '../../../shared/services/favorite.service';

@Component({
  selector: 'app-favorite',
  templateUrl: './favorite.component.html',
  styleUrls: ['./favorite.component.scss'],
  providers: [DestroyService],
})
export class FavoriteComponent implements OnInit {
  products: FavoriteType[] = [];
  serverStaticPath = environment.serverStaticPath;
  countInCart: number = 0;
  count: number = 1;

  removeFromFavorites(id: string) {
    this.favoriteService
      .removeFavorite(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: DefaultResponseType) => {
        if (data.error) {
          throw new Error(data.message);
        }
        this.products = this.products.filter((item) => item.id !== id);
      });
  }

  removeFromCart(product: FavoriteType) {
    this.cartService
      .updateCart(product.id, 0)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }
        product.countInCart = 0;
      });
  }

  updateCount(value: number, product: FavoriteType) {
    this.count = value;
    if (product.countInCart) {
      this.cartService
        .updateCart(product.id, this.count)
        .pipe(takeUntil(this.destroy$))
        .subscribe((data: CartType | DefaultResponseType) => {
          if ((data as DefaultResponseType).error !== undefined) {
            throw new Error((data as DefaultResponseType).message);
          }
          product.countInCart = this.count;
        });
    }
  }

  addToCart(product: FavoriteType): void {
    this.cartService
      .updateCart(product.id, this.count)
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }
        product.countInCart = this.count;
      });
  }

  private getFavorites() {
    this.favoriteService
      .getFavorites()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: FavoriteType[] | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          const error = (data as DefaultResponseType).message;
          throw new Error(error);
        }
        this.products = data as FavoriteType[];
      });
  }

  private getCart() {
    this.cartService
      .getCart()
      .pipe(takeUntil(this.destroy$))
      .subscribe((products: DefaultResponseType | CartType) => {
        if ((products as DefaultResponseType).error !== undefined) {
          const error = (products as DefaultResponseType).message;
          throw new Error(error);
        }
        this.products = this.products.map((product) => {
          const productInCart = (products as CartType).items.find(
            (item) => item.product.id === product.id
          );
          if (productInCart) {
            product.countInCart = productInCart.quantity;
          }
          return product;
        });
      });
  }

  constructor(
    private favoriteService: FavoriteService,
    private cartService: CartService,
    private readonly destroy$: DestroyService
  ) {}

  ngOnInit(): void {
    this.getFavorites();
    this.getCart();
  }
}
