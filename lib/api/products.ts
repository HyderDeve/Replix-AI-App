import { request } from "./client";
import { type Infer, array, nullable, number, object, string } from "./decode";

const product = object({
  id: string,
  name: string,
  description: string,
  price: nullable(string),
  upload_id: nullable(string),
  image_url: nullable(string),
  photos: number,
  used: number,
});
export type ServerProduct = Infer<typeof product>;

export interface ProductChanges {
  name?: string;
  description?: string;
  price?: string;
}

export const listProducts = () => request("/products/", object({ products: array(product) }));

export const createProduct = (json: ProductChanges & { upload_id: string }) =>
  request("/products/", product, { method: "POST", json });

export const updateProduct = (id: string, json: ProductChanges) =>
  request(`/products/${id}`, product, { method: "PATCH", json });

export const deleteProduct = (id: string) => request(`/products/${id}`, (v) => v, { method: "DELETE" });
