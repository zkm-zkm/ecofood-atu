const token=process.env.TELEGRAM_BOT_TOKEN;
const secret=process.env.TELEGRAM_WEBHOOK_SECRET;
const publicUrl=String(process.env.ECOFOOD_PUBLIC_URL||'').replace(/\/$/,'');
if(!token){console.error('Set TELEGRAM_BOT_TOKEN in the environment.');process.exit(1)}
const remove=process.argv.includes('--delete');
if(!remove&&(!secret||!/^[A-Za-z0-9_-]{1,256}$/.test(secret))){console.error('Set TELEGRAM_WEBHOOK_SECRET to 1–256 letters, numbers, underscores, or hyphens.');process.exit(1)}
if(!remove&&!/^https:\/\//i.test(publicUrl)){console.error('Set ECOFOOD_PUBLIC_URL to the public HTTPS site origin.');process.exit(1)}
const method=remove?'deleteWebhook':'setWebhook';
const payload=remove?{drop_pending_updates:false}:{url:`${publicUrl}/api/telegram/webhook`,secret_token:secret,allowed_updates:['message'],drop_pending_updates:false};
const response=await fetch(`https://api.telegram.org/bot${token}/${method}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
const result=await response.json().catch(()=>({}));
if(!response.ok||!result.ok){console.error(`Telegram ${method} failed (HTTP ${response.status}). Check the bot token, HTTPS endpoint, and webhook configuration.`);process.exit(1)}
console.log(remove?'Telegram webhook removed.':'Telegram webhook configured.');
