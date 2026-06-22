import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function uploadChatImage(uri: string, topicId: number): Promise<string> {
  const ext = uri.split(".").pop()?.split("?")[0] || "jpg";
  const fileName = `chat/${topicId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

  let fileBody: Blob | ArrayBuffer;

  if (uri.startsWith("data:")) {
    const base64 = uri.split(",")[1];
    const bytes = atob(base64);
    const ab = new ArrayBuffer(bytes.length);
    const ua = new Uint8Array(ab);
    for (let i = 0; i < bytes.length; i++) ua[i] = bytes.charCodeAt(i);
    fileBody = ab;
  } else {
    const response = await fetch(uri);
    fileBody = await response.blob();
  }

  const { data, error } = await supabase.storage
    .from("chat-images")
    .upload(fileName, fileBody, {
      contentType: `image/${ext === "jpg" ? "jpeg" : ext}`,
      upsert: false,
    });

  if (error) throw new Error(error.message);

  const { data: urlData } = supabase.storage.from("chat-images").getPublicUrl(data.path);
  return urlData.publicUrl;
}
