import { Component, OnInit } from '@angular/core';
import { takeUntil } from 'rxjs';
import { DestroyService } from 'src/app/shared/services/destroy.service';
import { DefaultResponseType } from '../../../../types/default-response.type';
import { OrderType } from '../../../../types/order.type';
import { OrderService } from '../../../shared/services/order.service';
import { OrderStatusUtil } from '../../../shared/utils/order-status.util';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
  providers: [DestroyService],
})
export class OrdersComponent implements OnInit {
  orders: OrderType[] = [];
  constructor(
    private orderService: OrderService,
    private readonly destroy$: DestroyService
  ) {}

  ngOnInit(): void {
    this.orderService
      .getOrders()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: OrderType[] | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }
        this.orders = (data as OrderType[]).map((item) => {
          const status = OrderStatusUtil.getStatusAndColor(item.status);
          item.statusRus = status.name;
          item.color = status.color;

          return item;
        });
      });
  }
}
