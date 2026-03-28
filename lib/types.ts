/**
 * PostgreSQL Schema Types for Art Marketplace
 * These types match the database tables and can be used with Supabase.
 */

export type UserRole = 'collector' | 'artist' | 'admin' | 'developer';

export interface Profile {
  id: string; // matches auth.users.id
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  bio: string | null;
  instagram_url: string | null;
  updated_at: string;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  image_url: string;
  artist_id: string; // references profiles.id
  is_sold_out?: boolean;
  created_at: string;
  // Join data
  artist_profile?: Profile;
}

export interface Order {
  id: string;
  user_id: string;
  merchant_uid: string | null;
  payment_id: string | null;
  total_amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
}

export interface ShippingAddress {
  id: string;
  user_id: string;
  address_name: string;
  recipient_name: string;
  phone_number: string;
  zip_code: string;
  address: string;
  detail_address: string;
  is_default: boolean;
  created_at: string;
}
export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}
