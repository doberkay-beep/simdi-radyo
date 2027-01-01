// Sunucu + istemci ortak i18n çekirdeği (bu dosyada "use client" YOK, böylece
// sunucu bileşenleri de içeri aktarabilir). İstemci tarafı hook'lar i18n.ts'te.

export type Dil = "tr" | "en";

// Yerel dil: SOZLUK'taki metinler bu dillerde de gösterilir (lib/diller/<kod>.json).
// Satır içi `dil === "en" ? … : …` ayrımları taban dile (tr/en) göre kalır: Türkçe olmayan herkes
// o metinleri İngilizce görür, SOZLUK'tan gelenleri kendi dilinde. Eksik anahtar İngilizceye düşer.
export const YEREL_DILLER = [
  "ar", "az", "bg", "bn", "ca", "cs", "da", "de", "el", "es", "fa", "fi", "fr", "gu", "he", "hi", "hr", "hu",
  "id", "it", "ja", "kk", "kn", "ko", "lt", "ml", "mr", "ms", "nb", "nl", "or", "pa", "pl", "pt-BR", "pt-PT",
  "ro", "ru", "sk", "sl", "sv", "ta", "te", "th", "uk", "ur", "vi", "zh-Hans", "zh-Hant",
] as const;

export function tabanDil(yerel: string): Dil {
  return yerel === "tr" ? "tr" : "en";
}

/** Tarayıcı dil etiketlerinden (ör. "pt-PT", "zh-TW", "de-AT") desteklenen ilk yerel kod; yoksa "en". */
export function yerelSec(etiketler: readonly string[]): string {
  for (const ham of etiketler) {
    const e = ham.trim().split(";")[0].replace("_", "-").toLowerCase();
    if (!e) continue;
    const [ana, bolge = ""] = e.split("-");
    if (ana === "tr") return "tr";
    if (ana === "en") return "en";
    if (ana === "zh") return ["tw", "hk", "mo", "hant"].includes(bolge) ? "zh-Hant" : "zh-Hans";
    if (ana === "pt") return bolge === "" || bolge === "br" ? "pt-BR" : "pt-PT";
    if (ana === "no" || ana === "nn" || ana === "nb") return "nb";
    if (ana === "iw") return "he";
    if (ana === "in") return "id";
    if ((YEREL_DILLER as readonly string[]).includes(ana)) return ana;
  }
  return "en";
}

export function yerelGecerli(v: string | null | undefined): v is string {
  return !!v && (v === "tr" || v === "en" || (YEREL_DILLER as readonly string[]).includes(v));
}

const EK: Record<string, Record<string, string>> = {};

/** Yerel sözlüğü bir kez yükler (her dil ayrı parça; yalnız gereken iner). */
export async function sozlukYukle(yerel: string): Promise<void> {
  if (yerel === "tr" || yerel === "en" || EK[yerel] || !yerelGecerli(yerel)) return;
  try {
    const m = await import(`./diller/${yerel}.json`);
    EK[yerel] = (m.default ?? m) as Record<string, string>;
  } catch {
    // sözlük inmezse İngilizce kalır
  }
}

export const SOZLUK: Record<string, { tr: string; en: string }> = {
  // Site menüsü (lib/menu.ts); 48 dil lib/diller/*.json içinde menu.*
  "menu.dinle": { tr: "Dinle", en: "Listen" },
  "menu.rakamlar": { tr: "Rakamlar", en: "Numbers" },
  "menu.oku": { tr: "Oku", en: "Read" },
  "menu.liste": { tr: "Liste", en: "Chart" },
  "menu.suan": { tr: "Şu an", en: "Now" },
  "menu.kesif": { tr: "Keşif", en: "Discover" },
  "menu.fal": { tr: "Bugün ne dinlesem?", en: "What should I listen to?" },
  "menu.dunya": { tr: "Dünya", en: "World" },
  "menu.arsiv": { tr: "Arşiv", en: "Archive" },
  "menu.harita": { tr: "Canlı harita", en: "Live map" },
  "menu.gunbatimi": { tr: "Gün batımı", en: "Sunset" },
  "menu.aylik": { tr: "Aylık rapor", en: "Monthly report" },
  "menu.haftalik": { tr: "Haftalık rapor", en: "Weekly report" },
  "menu.gece3": { tr: "Gece 3 listesi", en: "3 a.m. chart" },
  "menu.rekorlar": { tr: "Rekorlar", en: "Records" },
  "menu.tesadufler": { tr: "Tesadüfler", en: "Coincidences" },
  "menu.yazilar": { tr: "Yazılar", en: "Essays" },
  "menu.hakkinda": { tr: "Hakkında", en: "About" },
  "menu.film": { tr: "Film", en: "The film" },
  "menu.sitene": { tr: "Sitene ekle", en: "Add to your site" },
  "menu.menu": { tr: "Menü", en: "Menu" },
  "menu.bolumler": { tr: "Bölümler", en: "Sections" },
  "menu.tumu": { tr: "Bütün bölümler", en: "All sections" },
  "menu.sitehar": { tr: "Site haritası", en: "Site map" },
  // Mağaza kabuğu (/uygulama): 48 dilin karşılıkları lib/diller/*.json içinde (iOS kataloğundan + çeviri).
  "uyg.dinle": { tr: "Dinle", en: "Listen" },
  "uyg.radyolar": { tr: "Radyolar", en: "Radio" },
  "uyg.favoriler": { tr: "Favorilerin", en: "Your Favorites" },
  "uyg.ara": { tr: "Radyo, şarkı ya da sanatçı ara", en: "Search stations, songs or artists" },
  "uyg.hepsi": { tr: "Hepsi", en: "All" },
  "uyg.canli": { tr: "{n} radyoda şu an bir şarkı çalıyor", en: "A song is playing on {n} stations right now" },
  "uyg.bos": { tr: "Aramana uyan radyo yok.", en: "No station matches your search." },
  "uyg.favBos": { tr: "Henüz favorin yok. Bir radyonun yıldızına dokun, burada dursun.", en: "No favorites yet. Tap a station's star to keep it here." },
  "uyg.yukleniyor": { tr: "Radyolar geliyor…", en: "Loading stations…" },
  "uyg.hata": { tr: "Bağlantı kurulamadı. Birazdan yeniden denenecek.", en: "Couldn't connect. Trying again shortly." },
  "uyg.durdur": { tr: "Durdur", en: "Stop" },
  "uyg.cal": { tr: "Çal", en: "Play" },
  "uyg.baglaniyor": { tr: "bağlanıyor…", en: "connecting…" },
  "uyg.calamadi": { tr: "bu radyo şu an çalamadı", en: "this station can't play right now" },
  "uyg.izin": { tr: "Buradaki her radyo, yayınının uygulamada yer alması için yazılı izin verdi.", en: "Every station here has given written permission for its stream to appear in the app." },
  "uyg.favEkle": { tr: "Favorilere ekle", en: "Add to favorites" },
  "uyg.favCikar": { tr: "Favorilerden çıkar", en: "Remove from favorites" },
  "uyg.ses": { tr: "Ses", en: "Volume" },
  "uyg.cevrimici": { tr: "Çevrimiçi", en: "Online only" },

  // gezinme
  "nav.kesif": { tr: "keşif", en: "discover" },
  "nav.kose": { tr: "köşe", en: "essays" },
  "nav.nabiz": { tr: "şu an", en: "now" },
  "nav.oyun": { tr: "oyunlar", en: "games" },
  "nav.arsiv": { tr: "arşiv →", en: "archive →" },
  "nav.gelistirici": { tr: "hakkında", en: "about" },
  "nav.fal": { tr: "fal", en: "fortune" },
  "nav.liste": { tr: "liste", en: "chart" },
  "nav.simdi": { tr: "← nowby", en: "← nowby" },
  "nav.canli": { tr: "canlı", en: "live" },
  "nav.tumRadyolar": { tr: "← tüm radyolar", en: "← all stations" },
  // ana ekran
  "home.ara": { tr: "İstasyon ara…  (/ ile hızlı ara, boşluk çal/dur)", en: "Search stations…  (/ to focus, space to play/pause)" },
  "home.tumu": { tr: "tümü", en: "all" },
  "home.favoriler": { tr: "favoriler", en: "favorites" },
  "home.hepsi": { tr: "hepsi", en: "all" },
  "home.turkiye": { tr: "Türkiye", en: "Turkey" },
  "home.dunya": { tr: "dünya", en: "world" },
  "home.simdiCalanlar": { tr: "şu an çalanlar", en: "playing now" },
  // nabız
  "nabiz.baslik1": { tr: "Şu an", en: "Now" },
  "nabiz.baslik2": { tr: "radyoda", en: "on the radio" },
  "nabiz.alt": { tr: "Türk radyosunun kalp atışı — canlı.", en: "The heartbeat of Turkish radio — live." },
  "nabiz.ruhHali": { tr: "şu an Türkiye'nin ruh hali", en: "Turkey's mood right now" },
  "nabiz.eszamanli": { tr: "şu an birden fazla istasyonda", en: "on multiple stations right now" },
  "nabiz.enCok": { tr: "son 24 saatte en çok çalanlar", en: "most played in the last 24h" },
  "nabiz.sanatcilar": { tr: "en çok çalan sanatçılar (24 saat)", en: "most played artists (24h)" },
  "nabiz.yukselen": { tr: "yükselen ↑", en: "rising ↑" },
  "nabiz.hareketliSaat": { tr: "en hareketli saat (7 gün)", en: "busiest hour (7 days)" },
  // keşif
  "kesif.baslik": { tr: "Keşif", en: "Discover" },
  "kesif.alt": { tr: "rastlantıya bırak — bir frekans seni bulsun.", en: "leave it to chance — let a frequency find you." },
  "kesif.gununIst": { tr: "günün istasyonu", en: "station of the day" },
  "kesif.zar": { tr: "zar at", en: "roll the dice" },
  "kesif.rastgele": { tr: "rastgele", en: "random" },
  "kesif.enSevilen": { tr: "en sevilenler ♥", en: "most loved ♥" },
  "kesif.ruhHali": { tr: "ruh haline göre", en: "by mood" },
  "kesif.tureGore": { tr: "türe göre gez", en: "browse by genre" },
  "kesif.yukleniyor": { tr: "istasyonlar getiriliyor…", en: "loading stations…" },
  "kesif.hata": { tr: "Getirilemedi. Birazdan tekrar dene.", en: "Couldn't load. Try again shortly." },
  "kesif.zarBos": { tr: "zarı at, bir yere düşsün.", en: "roll the dice, let it land." },
  "kesif.ruhBos": { tr: "bu ruhta istasyon yok.", en: "no station for this mood." },
  // ruh halleri
  "ruh.sakin": { tr: "sakin", en: "calm" },
  "ruh.enerjik": { tr: "enerjik", en: "energetic" },
  "ruh.hüzünlü": { tr: "hüzünlü", en: "melancholic" },
  "ruh.odak": { tr: "odak", en: "focus" },
  "ruh.sakin.alt": { tr: "yavaşla, derin bir nefes", en: "slow down, breathe deep" },
  "ruh.enerjik.alt": { tr: "sesi aç, hızlan", en: "turn it up, speed up" },
  "ruh.hüzünlü.alt": { tr: "biraz dert, biraz şehir", en: "a little sorrow, a little city" },
  "ruh.odak.alt": { tr: "çalış, oku, dal", en: "work, read, dive in" },
  // arşiv
  "arsiv.zaman": { tr: "zaman makinesi", en: "time machine" },
  "arsiv.zamanDunGece": { tr: "dün gece 02:00", en: "last night 2 am" },
  "arsiv.zamanDunAksam": { tr: "dün akşam 21:00", en: "yesterday 9 pm" },
  "arsiv.zamanSabah": { tr: "bu sabah 07:30", en: "this morning 7:30" },
  "arsiv.zamanHafta": { tr: "↺ bir hafta önce şu an", en: "↺ a week ago, right now" },
  "arsiv.alt": { tr: "Dün radyoda çalan şarkılar, saat saat", en: "Songs played on the radio, hour by hour" },
  "arsiv.goster": { tr: "Göster", en: "Show" },
  "arsiv.ara": { tr: "arşivde parça / sanatçı ara…", en: "search archive for song / artist…" },
  "arsiv.araBtn": { tr: "ara", en: "search" },
  "arsiv.temizle": { tr: "temizle", en: "clear" },
  "arsiv.gecmiste": { tr: "geçmişte bugün", en: "on this day" },
  "arsiv.dun": { tr: "dün", en: "yesterday" },
  "arsiv.haftaOnce": { tr: "1 hafta önce", en: "1 week ago" },
  "arsiv.ayOnce": { tr: "1 ay önce", en: "1 month ago" },
  "arsiv.yilOnce": { tr: "1 yıl önce", en: "1 year ago" },
  "arsiv.simdiye": { tr: "şimdiye dön", en: "back to now" },
  "arsiv.saatNot": { tr: "Saatler Türkiye saatidir. Arşiv 15 Ağustos 2026'da başlar; Ekim'den önceki bazı günler eksiktir.", en: "Times are in Turkey time. The archive starts on 15 August 2026; some days before October are missing." },
  "arsiv.dunListe": { tr: "dün çalan şarkılar", en: "played yesterday" },
  "arsiv.paylas": { tr: "bu ânı paylaş", en: "share this moment" },
  "arsiv.kopyalandi": { tr: "kopyalandı ✓", en: "copied ✓" },
  "arsiv.basladi": { tr: "başladı:", en: "started at" },
  "arsiv.tarih": { tr: "Tarih", en: "Date" },
  "arsiv.saat": { tr: "Saat", en: "Time" },
  "arsiv.hata": { tr: "Arşiv şu an açılamadı. Birazdan yeniden dene.", en: "The archive could not be opened right now. Please try again in a moment." },
  "arsiv.bos": { tr: "Bu ana ait kayıt yok. Başka bir saat dene.", en: "No records for this moment. Try another time." },
  "arsiv.icinArsiv": { tr: "araması için arşiv", en: "in the archive" },
  // radyo sayfası
  "radyo.simdiCaliyor": { tr: "şu an çalıyor", en: "playing now" },
  "radyo.canliYayin": { tr: "canlı yayın", en: "live broadcast" },
  "radyo.canliRadyo": { tr: "canlı radyo", en: "live radio" },
  "radyo.benzer": { tr: "benzer istasyonlar", en: "similar stations" },
  "radyo.canli": { tr: "canlı", en: "live" },
  "radyo.resmiSite": { tr: "Resmî site:", en: "Official site:" },
  // oynatıcı
  "player.dinle": { tr: "▶ Canlı Dinle", en: "▶ Listen Live" },
  "player.resmiSitedeDinle": { tr: "Resmî sitesinde dinle", en: "Listen on the official site" },
  "player.durdur": { tr: "❚❚ Durdur", en: "❚❚ Stop" },
  "player.baglaniyor": { tr: "bağlanıyor…", en: "connecting…" },
  "player.ulasilamadi": { tr: "yayına ulaşılamadı", en: "stream unavailable" },
  "player.birlikte": { tr: "şu an {n} kişi seninle dinliyor", en: "{n} people listening with you right now" },
  "player.paylas": { tr: "paylaş", en: "share" },
  "player.kopyalandi": { tr: "kopyalandı ✓", en: "copied ✓" },
  "player.kart": { tr: "kart", en: "card" },
  // frekans kartı
  "frekans.baslik": { tr: "Frekans Kartın", en: "Your Frequency Card" },
  "frekans.kapat": { tr: "kapat", en: "close" },
  "frekans.az": { tr: "Kartını çıkarabilmem için biraz daha dinle — en az birkaç istasyon gezindikten sonra buraya dön.", en: "Listen a bit more first — come back after a few stations." },
  "frekans.paylas": { tr: "kartı paylaş / indir", en: "share / download card" },
  "frekans.gizli": { tr: "günlük yalnız bu tarayıcıda tutulur; hiçbir yere gönderilmez.", en: "your log lives only in this browser; nothing is uploaded." },
  "nav.frekansim": { tr: "frekansım", en: "my frequency" },
  // şarkı yakala / müzik defteri
  "nav.avlarim": { tr: "müzik defterim", en: "my music journal" },
  "av.baslik": { tr: "Müzik Defterim", en: "Music Journal" },
  "av.yakala": { tr: "kaydet", en: "save" },
  "av.yakalandi": { tr: "yakalandı", en: "caught" },
  "av.bos": { tr: "Defter henüz boş. Hoşuna giden bir parça çalarken av düğmesine bas — buraya düşer.", en: "The journal is empty. When a song you like is playing, tap catch — it lands here." },
  "av.izle": { tr: "sanatçıyı izle", en: "watch artist" },
  "av.izleniyor": { tr: "izleniyor", en: "watching" },
  "av.izlemeBirak": { tr: "izlemeyi bırak", en: "stop watching" },
  "av.izlenenler": { tr: "izlenen sanatçılar", en: "watched artists" },
  "av.sil": { tr: "kaydı sil", en: "remove entry" },
  "av.temizle": { tr: "defteri temizle", en: "clear the book" },
  "av.gizli": { tr: "avların yalnız bu tarayıcıda tutulur; hiçbir yere gönderilmez.", en: "your catches live only in this browser; nothing is uploaded." },
  "av.radar": { tr: "radarına takıldı — izlediğin sanatçı şu an çalıyor", en: "on your radar — a watched artist is playing now" },
  "av.dinle": { tr: "dinle", en: "listen" },
  // birlikte dinle
  "oda.baslik": { tr: "birlikte dinle", en: "listen together" },
  "oda.davet": { tr: "Bir dinleme odasına davetlisin — istasyonu oda sahibi seçer, birlikte geçersiniz.", en: "You're invited to a listening room — the host picks the station, you switch together." },
  "oda.katil": { tr: "odaya katıl", en: "join room" },
  "oda.yoksay": { tr: "yok say", en: "dismiss" },
  "oda.kopyalandi": { tr: "davet linki kopyalandı — arkadaşına yolla", en: "invite link copied — send it to a friend" },
  "oda.ayril": { tr: "odadan ayrıl", en: "leave room" },
  "oda.hostGitti": { tr: "oda sahibi ayrıldı — oda kapandı.", en: "the host left — room closed." },
  // radyoyla uyan
  "alarm.baslik": { tr: "radyoyla uyan", en: "wake with radio" },
  "alarm.kur": { tr: "kur", en: "set" },
  "alarm.kaldir": { tr: "alarmı kaldır", en: "remove alarm" },
  "alarm.not": { tr: "sekme açık kaldığı sürece, saati gelince çalar", en: "plays at the set time while this tab stays open" },
  "alarm.istasyon": { tr: "istasyon", en: "station" },
  // rozetler & şairin frekansı
  "rozet.baslik": { tr: "rozetler", en: "badges" },
  "sair.baslik": { tr: "şairin frekansı", en: "the poet's pick" },
  "kopru.kitap": { tr: "nowby'yi kuran yazarın kitabı:", en: "A book by the writer who built nowby.:" },
  "wrapped.baslik": { tr: "ay kapandı — frekans karnen hazır", en: "the month is in — your frequency report is ready" },
  "wrapped.alt": { tr: "Karnenle yüzleş, kartını bas, story'ne at.", en: "Face the numbers, print your card, share it." },
  "manset.istasyon": { tr: "istasyon", en: "stations" },
  "manset.ulke": { tr: "ülke", en: "countries" },
  "manset.rota": { tr: "İstanbul'dan Seul'e", en: "Istanbul to Seoul" },
  "manset.canli": { tr: "şu an çalıyor", en: "playing now" },
  "nav.daha": { tr: "daha", en: "more" },
  "nav.dahaKapat": { tr: "kapat", en: "less" },
  "home.araKisa": { tr: "istasyon ara…", en: "search stations…" },
  "oda.hosgeldin": { tr: "Hoş geldin Beğendiysen ♥ ile favorilere ekle; telefonda 'Ana Ekrana Ekle' dersen hep cebinde.", en: "Welcome If you like it, ♥ a favorite; 'Add to Home Screen' keeps it in your pocket." },
  // topluluk geri bildirimi
  "gb.yanlis": { tr: "yanlış şarkı mı yazıyor? bildir", en: "wrong song showing? report" },
  "gb.tesekkur": { tr: "bildirildi — teşekkürler ✓", en: "reported — thanks ✓" },
  "gb.onerBaslik": { tr: "bir istasyon öner", en: "suggest a station" },
  "gb.onerYer": { tr: "istasyon adı + varsa yayın linki…", en: "station name + stream link if you have it…" },
  "gb.gonder": { tr: "gönder", en: "send" },
  "gb.onerTesekkur": { tr: "Ulaştı — teşekkürler; uygunsa kadrana eklenir.", en: "Received — thanks; if it fits, it joins the dial." },
  "gb.hata": { tr: "Gönderilemedi — 2-300 karakter olsun.", en: "Couldn't send — keep it 2-300 characters." },
  // alarm v2
  "alarm.rastgele": { tr: "rastgele istasyonla uyan", en: "wake to a random station" },
  "alarm.kademeli": { tr: "ses 30 saniyede yavaşça açılır", en: "volume fades in over 30 seconds" },
  // kalp defteri
  "defter.baslik": { tr: "kalp defteri", en: "guestbook" },
  "defter.yer": { tr: "bir anı bırak… (140 karakter)", en: "leave a note… (140 chars)" },
  "defter.birak": { tr: "bırak", en: "post" },
  "defter.hata": { tr: "Gönderilemedi — link olmasın, 2–140 karakter olsun.", en: "Couldn't post — no links, 2–140 chars." },
  "defter.ilk": { tr: "ilk anıyı sen bırak.", en: "be the first to leave a note." },
  // ortak
  "ortak.kalpGonder": { tr: "bu istasyona kalp gönder", en: "send this station a heart" },
  // ana ekran kontrolleri (kahraman + filtre çubuğu)
  "home.altyazi": { tr: "radyoda şu an ne çalıyor", en: "what's playing on the radio now" },
  "home.filtreler": { tr: "filtreler", en: "filters" },
  "home.beniSasirt": { tr: "beni şaşırt", en: "surprise me" },
  "home.beniSasirtIpucu": { tr: "rastgele bir ülkenin rastgele istasyonuna ışınlan", en: "teleport to a random station in a random country" },
  "home.sairinFrekansi": { tr: "şairin frekansı", en: "poet's frequency" },
  "home.sira": { tr: "sıra", en: "sort" },
  "home.siraOne": { tr: "öne çıkan", en: "featured" },
  "home.siraTur": { tr: "tür", en: "genre" },
  "home.neDinlesem": { tr: "ne dinlesem?", en: "what should I play?" },
  "home.baskaOner": { tr: "başka öner", en: "suggest another" },
  "home.cal": { tr: "Çal", en: "Play" },
  "home.sayfasi": { tr: "sayfası", en: "page" },
  "home.atlas": { tr: "atlas", en: "atlas" },
  "home.uykuZamanlayici": { tr: "uyku zamanlayıcı", en: "sleep timer" },
  "home.filtreleriTemizle": { tr: "filtreleri temizle", en: "clear filters" },
  "kadran.dokun": { tr: "dokun, çalsın", en: "tap to play" },
  "kadran.simdiKadranda": { tr: "şu an kadranda", en: "now on the dial" },
  // durum / yükleniyor mesajları
  "durum.aranıyor": { tr: "aranıyor…", en: "searching…" },
  "durum.yukleniyor": { tr: "Yükleniyor…", en: "Loading…" },
  "arsiv.sozcuk": { tr: "arşiv", en: "archive" },
  "arsiv.aramaBos": { tr: "Arşivde bu aramaya kayıt yok (henüz).", en: "No archive records for this search (yet)." },
  "nabiz.olculuyor": { tr: "şu an çalanlar geliyor…", en: "loading what's on now…" },
  "nabiz.okunamadi": { tr: "Şu an çalanlar okunamadı. Birazdan tekrar dener.", en: "Couldn't load what's on now. Retrying shortly." },
  "nabiz.topluyor": { tr: "Şu an çalanlar toplanıyor… birazdan burada.", en: "Gathering what's on now… it'll appear here shortly." },
  "player.kalpGonder": { tr: "kalp gönder", en: "send a heart" },
};

export function ceviri(dil: string, anahtar: string): string {
  const e = SOZLUK[anahtar];
  if (!e) return anahtar;
  if (dil === "tr") return e.tr;
  if (dil === "en") return e.en;
  return EK[dil]?.[anahtar] ?? e.en;
}

// İstasyon türü → görünen ad (dile göre). Veri Türkçe; yalnızca etiket çevrilir.
const TUR_ADI: Record<string, string> = {
  haber: "news",
  arabesk: "arabesque",
  caz: "jazz",
  türkü: "Turkish folk",
  nostalji: "nostalgia",
  rock: "rock",
  klasik: "classical",
  elektronik: "electronic",
  "türkçe pop": "Turkish pop",
  pop: "pop",
  alternatif: "alternative",
  tsm: "Turkish art music",
  metal: "metal",
  latin: "latin",
  enstrümantal: "instrumental",
  akustik: "acoustic",
  dans: "dance",
  slow: "slow songs",
  "türk sanat": "Turkish art music",
};

// Veride küçük harfle ya da kısaltma olarak duran türlerin Türkçe yazımı.
const TUR_ADI_TR: Record<string, string> = { "türkçe pop": "Türkçe pop", tsm: "Türk sanat müziği", "türk sanat": "Türk sanat müziği" };

/** Tür adı ziyaretçinin yerel dilinde (sözlükte "tur.<tür>" varsa), yoksa tr/en. */
export function turAdiYerel(yerel: string, tur: string | null | undefined): string {
  if (!tur) return "";
  if (yerel === "tr" || yerel === "en") return turAdi(yerel, tur);
  return EK[yerel]?.[`tur.${tur}`] ?? turAdi("en", tur);
}

export function turAdi(dil: Dil, tur: string | null | undefined): string {
  if (!tur) return "";
  return dil === "en" ? TUR_ADI[tur] || tur : TUR_ADI_TR[tur] || tur;
}
