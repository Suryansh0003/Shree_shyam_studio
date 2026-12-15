import { createClient } from "@supabase/supabase-js";

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const cleanSupabaseUrl = rawSupabaseUrl
  .trim()
  .replace(/\/rest\/v1\/?$/, "")
  .replace(/\/+$/, "");

const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();
const cloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "").trim();
const uploadPreset = (
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "studio_orders"
).trim();

export const isBackendConfigured = Boolean(
  cleanSupabaseUrl && supabaseAnonKey && cloudName
);

export const supabase =
  cleanSupabaseUrl && supabaseAnonKey
    ? createClient(cleanSupabaseUrl, supabaseAnonKey)
    : null;

/**
 * Uploads a single File in original HD quality to Cloudinary.
 * Returns { url, publicId, width, height, bytes, format }.
 */
export function uploadPhotoToCloudinary(file, tokenNumber, onProgress) {
  return new Promise((resolve, reject) => {
    if (!cloudName) {
      reject(new Error("Missing VITE_CLOUDINARY_CLOUD_NAME in .env"));
      return;
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", `shree_shyam_orders/${tokenNumber}`);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    if (xhr.upload && typeof onProgress === "function") {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
          resolve({
            url: data.secure_url,
            publicId: data.public_id,
            width: data.width,
            height: data.height,
            bytes: data.bytes,
            format: data.format,
            name: file.name,
          });
        } else {
          reject(
            new Error(
              data?.error?.message ||
                `Cloudinary upload failed (${xhr.status}). Check unsigned preset "${uploadPreset}".`
            )
          );
        }
      } catch {
        reject(new Error("Invalid response from Cloudinary."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading photo to Cloudinary."));
    };

    xhr.send(formData);
  });
}

/**
 * Saves a complete studio order record into Supabase `orders` table.
 */
export async function saveOrderToSupabase(orderPayload) {
  if (!supabase) {
    throw new Error("Supabase URL or API Key missing in .env");
  }

  const { data, error } = await supabase
    .from("orders")
    .insert([orderPayload])
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Failed to save order in database.");
  }

  return data;
}

/**
 * Fetches latest orders for Studio Admin view.
 */
export async function fetchStudioOrders() {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message || "Failed to load orders.");
  }

  return data || [];
}

/**
 * Updates order status ('pending' | 'printing' | 'ready').
 */
export async function updateOrderStatus(orderId, status) {
  if (!supabase) return;

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    throw new Error(error.message || "Failed to update order status.");
  }
}
export async function deleteOrder(orderId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase.from("orders").delete().eq("id", orderId);

  if (error) {
    throw new Error(error.message || "Could not delete order from database.");
  }

  return true;
}

export async function fetchStudioDesigns() {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("studio_designs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message || "Could not load studio designs.");
  }

  return data || [];
}

export async function saveStudioDesign(designData) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("studio_designs")
    .insert([designData])
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Could not save design.");
  }

  return data;
}

export async function deleteStudioDesign(designId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase
    .from("studio_designs")
    .delete()
    .eq("id", designId);

  if (error) {
    throw new Error(error.message || "Could not delete design.");
  }

  return true;
}