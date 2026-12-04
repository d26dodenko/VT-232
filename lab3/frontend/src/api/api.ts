import axios from "axios";

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface SignupPayload extends AuthCredentials {
  fullName: string;
}

export interface CartItemPayload {
  userId: string | null;
  productId: string;
  images?: string[];
  img1?: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
}

export interface OrderProductItem {
  images: string[];
  title: string;
  productId: string | number;
  quantity: number;
  price: number;
}

export interface OrderPayload {
  userId: string | null;
  products: OrderProductItem[];
  totalPrice: number;
  shippingAddress: string;
  paymentStatus: string;
  orderStatus: string;
}

const api = axios.create({
  baseURL: "https://edgistify-assignment.vercel.app/api",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

export const signup = async (userData: SignupPayload) => {
  return await api.post("/users/register", userData);
};

export const login = async (credentials: AuthCredentials) => {
  return await api.post("/users/login", credentials);
};

export const getProducts = async () => {
  return await api.get("/products");
};

export const getProductById = async (id: string | number) => {
  return await api.get(`/products/${id}`);
};

export const addToCart = async (cartItems: CartItemPayload) => {
  return await api.post("/cart/add", cartItems);
};

export const getCartItems = async () => {
  return await api.get("/cart");
};

export const deleteCartItem = async (itemId: string | number) => {
  return await api.delete(`/cart/remove/${itemId}`);
};

export const createOrder = async (orderData: OrderPayload) => {
  return await api.post("/orders/create", orderData);
};

export const getOrder = async () => {
  return await api.get("/orders/get");
};

export default api;