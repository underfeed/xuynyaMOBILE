import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (!_client) {
    const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
    const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Supabase credentials not configured");
    _client = createClient(url, key);
  }
  return _client;
}

export async function uploadChatImage(uri: string): Promise<string> {
  const client = getClient();
  const filename = `${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
  const path = `public/${filename}`;

  const response = await fetch(uri);
  const blob = await response.blob();

  const { error } = await client.storage
    .from("chat-images")
    .upload(path, blob, { contentType: "image/jpeg", upsert: false });

  if (error) throw new Error(error.message);

  const { data } = client.storage.from("chat-images").getPublicUrl(path);
  return data.publicUrl;
}
