export type DeliveryStatus = 'PENDING' | 'ASSIGNED' | 'SHIPPED' | 'DELIVERED';

export interface Delivery {
  id: string;
  transactionId: string;
  customerId: string;
  address: string;
  city: string;
  status: DeliveryStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDeliveryInput {
  transactionId: string;
  customerId: string;
  address: string;
  city: string;
}
