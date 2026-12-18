export interface ProductWithStock {
  id: string;
  name: string;
  description: string;
  priceInCents: number;
  imageUrl: string;
  stock: {
    available: number;
    reserved: number;
  };
}
