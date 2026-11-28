import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

// দিয়ে সাইট: [ক্যাটাগরি, নাম, বিবরণ, লিংক]
const SITES = [
  [0,'জাতীয় তথ্য বাতায়ন','সরকারের জাতীয় ওয়েব পোর্টাল','https://bangladesh.gov.bd'],
  [0,'প্রধানমন্ত্রীর কার্যালয়','প্রধানমন্ত্রীর কার্যালয়ের ওয়েবসাইট','https://pmo.gov.bd'],
  [0,'মন্ত্রিপরিষদ বিভাগ','মন্ত্রিপরিষদ বিভাগের ওয়েবসাইট','https://cabinet.gov.bd'],
  [0,'সেবাকুঞ্জ','এক জায়গায় সরকারি অনলাইন সেবা','https://services.portal.gov.bd'],
  [0,'বাংলাদেশ ফরম','সরকারি ফরম ডাউনলোড','https://forms.gov.bd'],
  [1,'শিক্ষা মন্ত্রণালয়','শিক্ষা মন্ত্রণালয়ের ওয়েবসাইট','https://moedu.gov.bd'],
  [1,'শিক্ষা বোর্ড ফলাফল','SSC, HSC ও সমমানের ফলাফল','https://educationboardresults.gov.bd'],
  [1,'ঢাকা শিক্ষা বোর্ড','ঢাকা শিক্ষা বোর্ড','https://dhakaeducationboard.gov.bd'],
  [1,'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর','DSHE','https://dshe.gov.bd'],
  [1,'প্রাথমিক শিক্ষা অধিদপ্তর','DPE','https://dpe.gov.bd'],
  [1,'বিশ্ববিদ্যালয় মঞ্জুরি কমিশন','UGC','https://ugc.gov.bd'],
  [1,'জাতীয় বিশ্ববিদ্যালয়','অনার্স, ডিগ্রি ও মাস্টার্স','https://nu.ac.bd'],
  [1,'কারিগরি শিক্ষা বোর্ড','BTEB','https://bteb.gov.bd'],
  [2,'বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড','দাখিল ও আলিম','https://bmeb.gov.bd'],
  [2,'ঢাকা বিশ্ববিদ্যালয়','ঢাকা বিশ্ববিদ্যালয়','https://du.ac.bd'],
  [2,'বুয়েট','বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয়','https://buet.ac.bd'],
  [3,'বাংলাদেশ সরকারি কর্ম কমিশন','BPSC — নিয়োগ ও বিজ্ঞপ্তি','https://bpsc.gov.bd'],
  [3,'Teletalk AllJobs','সরকারি চাকরির অনলাইন আবেদন','https://alljobs.teletalk.com.bd'],
  [4,'NID সেবা','NID ডাউনলোড, স্ট্যাটাস ও সংশোধন','https://services.nidw.gov.bd'],
  [4,'NID উইং','জাতীয় পরিচয় নিবন্ধন অনুবিভাগ','https://nidw.gov.bd'],
  [4,'জন্ম নিবন্ধন যাচাই','জন্ম নিবন্ধন সনদ অনলাইনে যাচাই','https://everify.bdris.gov.bd'],
  [4,'ই-পাসপোর্ট','ই-পাসপোর্ট আবেদন ও স্ট্যাটাস','https://epassport.gov.bd'],
  [4,'ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর','DIP','https://dip.gov.bd'],
  [5,'ভূমি মন্ত্রণালয়','ই-নামজারি ও ভূমি উন্নয়ন কর','https://land.gov.bd'],
  [5,'ই-পর্চা','অনলাইনে খতিয়ান ও পর্চা','https://eporcha.gov.bd'],
  [6,'বাংলাদেশ ব্যাংক','কেন্দ্রীয় ব্যাংক','https://bb.org.bd'],
  [6,'জাতীয় রাজস্ব বোর্ড','NBR — কর ও ভ্যাট','https://nbr.gov.bd'],
  [6,'সোনালী ব্যাংক','সোনালী ব্যাংক পিএলসি','https://sonalibank.com.bd'],
  [7,'স্বাস্থ্য অধিদপ্তর','DGHS','https://dghs.gov.bd'],
  [7,'স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়','স্বাস্থ্য মন্ত্রণালয়','https://mohfw.gov.bd'],
  [8,'বাংলাদেশ সুপ্রিম কোর্ট','সুপ্রিম কোর্ট','https://supremecourt.gov.bd'],
  [8,'আইন ও বিচার বিভাগ','আইন মন্ত্রণালয়','https://minlaw.gov.bd'],
  [8,'বাংলাদেশ কোড','আইনের সংগ্রহ','https://bdlaws.minlaw.gov.bd'],
  [9,'বাংলাদেশ বিদ্যুৎ উন্নয়ন বোর্ড','BPDB','https://bpdb.gov.bd'],
  [9,'ঢাকা ওয়াসা','পানি ও পয়ঃনিষ্কাশন সেবা','https://dwasa.org.bd'],
  [9,'তিতাস গ্যাস','গ্যাস সেবা','https://titasgas.org.bd'],
  [9,'বিটিআরসি','টেলিযোগাযোগ নিয়ন্ত্রণ কমিশন','https://btrc.gov.bd'],
  [10,'বাংলাদেশ পুলিশ','পুলিশের ওয়েবসাইট','https://police.gov.bd'],
  [10,'ফায়ার সার্ভিস','ফায়ার সার্ভিস ও সিভিল ডিফেন্স','https://fireservice.gov.bd'],
  [11,'পুলিশ ক্লিয়ারেন্স','অনলাইন পুলিশ ক্লিয়ারেন্স সনদ','https://pcc.police.gov.bd'],
  [11,'বাংলাদেশ পরিসংখ্যান ব্যুরো','BBS','https://bbs.gov.bd'],
  [11,'নির্বাচন কমিশন','নির্বাচন কমিশন সচিবালয়','https://ecs.gov.bd']
].map(([cat, name, desc, url], i) => ({ id: 's' + i, cat, name, desc, url }));

const DEFAULTS = {
  settings: {
    whatsapp: '', clock: true, converter: true, hijriOffset: 0,
    recharge: { on: true, ops: { gp: true, robi: true, bl: true, airtel: true, teletalk: true }, amounts: [20, 50, 100, 200, 500], min: 10, max: 5000 },
    directory: { on: true },
    prayer: { on: true, city: 'Savar, Dhaka, Bangladesh', lat: 23.8583, lng: 90.2667, adj: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } }
  },
  services: [
    { id: '1', title: 'PDF তৈরি', desc: 'নথি PDF-এ রূপান্তর ও সম্পাদনা' },
    { id: '2', title: 'CV তৈরি', desc: 'পেশাদার CV ডিজাইন' },
    { id: '3', title: 'টাইপিং', desc: 'বাংলা ও ইংরেজি টাইপিং' }
  ],
  sites: SITES
};

const hash = (s) => createHash('sha256').update(String(s)).digest();
const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...a }; for (const k in (b || {})) o[k] = isObj(a[k]) ? merge(a[k], b[k]) : b[k]; return o; };
const num = (v, lo, hi, d) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };

function clean(b) {
  const s = b.settings, D = DEFAULTS.settings, r = s.recharge || {}, p = s.prayer || {}, adj = p.adj || {};
  return {
    settings: {
      whatsapp: String(s.whatsapp || '').replace(/\D/g, '').slice(0, 15),
      clock: s.clock !== false, converter: s.converter !== false,
      hijriOffset: Math.round(num(s.hijriOffset, -2, 2, 0)),
      recharge: {
        on: r.on !== false,
        ops: Object.fromEntries(Object.keys(D.recharge.ops).map((k) => [k, !(r.ops && r.ops[k] === false)])),
        amounts: (Array.isArray(r.amounts) ? r.amounts : D.recharge.amounts).map(Number).filter((x) => x > 0 && x <= 100000).slice(0, 12),
        min: num(r.min, 1, 100000, 10), max: num(r.max, 1, 100000, 5000)
      },
      directory: { on: !(s.directory && s.directory.on === false) },
      prayer: {
        on: p.on !== false, city: String(p.city || D.prayer.city).slice(0, 60),
        lat: num(p.lat, -66, 66, D.prayer.lat), lng: num(p.lng, -180, 180, D.prayer.lng),
        adj: Object.fromEntries(Object.keys(D.prayer.adj).map((k) => [k, Math.round(num(adj[k], -30, 30, 0))]))
      }
    },
    services: b.services.slice(0, 200).map((x) => ({
      id: String(x.id || Date.now()).slice(0, 40), title: String(x.title || '').slice(0, 80), desc: String(x.desc || '').slice(0, 300)
    })),
    sites: (Array.isArray(b.sites) ? b.sites : []).slice(0, 500)
      .filter((x) => x && /^https?:\/\//i.test(String(x.url || '')))
      .map((x) => ({ id: String(x.id || Date.now()).slice(0, 40), cat: Math.round(num(x.cat, 0, 11, 11)), name: String(x.name || '').slice(0, 100), desc: String(x.desc || '').slice(0, 200), url: String(x.url).slice(0, 500) }))
  };
}

export default async (req) => {
  const store = getStore('site');
  if (req.method === 'GET') {
    const d = await store.get('data', { type: 'json' });
    if (!d) return json(DEFAULTS);
    return json({ settings: merge(DEFAULTS.settings, d.settings), services: d.services || DEFAULTS.services, sites: d.sites || DEFAULTS.sites });
  }
  const pw = process.env.ADMIN_PASSWORD;
  const ok = !!pw && timingSafeEqual(hash(req.headers.get('x-admin-password') || ''), hash(pw));
  if (!ok) return json({ error: 'অননুমোদিত' }, 401);
  if (new URL(req.url).searchParams.get('login')) return json({ ok: true });
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: 'অবৈধ JSON' }, 400); }
  if (!b || !isObj(b.settings) || !Array.isArray(b.services)) return json({ error: 'অবৈধ ডেটা' }, 400);
  await store.setJSON('data', clean(b));
  return json({ ok: true });
};
