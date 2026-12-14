// Country Market: envía notificaciones push a los celulares de un usuario.
// La llama la base de datos (cm_notificar) con un token secreto guardado en Vault.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
let conf: { pub: string; priv: string; token: string } | null = null;

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  if (!conf) {
    const { data, error } = await sb.rpc("cm_push_conf");
    if (error || !data?.[0]?.priv) return new Response("sin configuración", { status: 500 });
    conf = data[0];
    webpush.setVapidDetails("mailto:ignacio.tore.deymonnaz@gmail.com", conf!.pub, conf!.priv);
  }
  if (req.headers.get("x-cm-token") !== conf!.token) return new Response("no autorizado", { status: 401 });
  const { user_id, title, body, url } = await req.json();
  const { data: subs } = await sb.from("cm_push_subs").select("id,endpoint,p256dh,auth").eq("user_id", user_id);
  const payload = JSON.stringify({ title, body, url: url || "/" });
  const res = await Promise.all((subs ?? []).map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: "high" });
      return "ok";
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from("cm_push_subs").delete().eq("id", s.id);
      return `error ${code ?? (e as Error).message}`;
    }
  }));
  return Response.json({ enviados: res });
});
