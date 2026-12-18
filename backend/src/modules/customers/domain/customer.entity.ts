export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  createdAt: Date;
}

export interface CreateCustomerInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}
