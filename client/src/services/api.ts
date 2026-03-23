import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});

export interface Product {
  ProductId: number;
  Name: string;
  Description: string;
  Price: number;
  ImageUrl: string;
  StockQuantity: number;
  CategoryId: number;
  CategoryName: string;
}

export interface Category {
  CategoryId: number;
  Name: string;
  Description: string;
}

export interface OrderItem {
  ProductId: number;
  Quantity: number;
  UnitPrice: number;
}

export interface OrderResponse {
  OrderId: number;
  TotalAmount: number;
  Status: string;
  ItemCount: number;
}

export const getProducts = () => api.get<Product[]>('/api/products');
export const getProduct = (id: number) => api.get<Product>(`/api/products/${id}`);
export const getCategories = () => api.get<Category[]>('/api/categories');
export const createOrder = (customerId: number, items: OrderItem[]) =>
  api.post<OrderResponse>('/api/orders', { CustomerId: customerId, Items: items });
