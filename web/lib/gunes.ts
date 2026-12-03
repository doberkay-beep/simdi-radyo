/* Gün batımı hesabı — NOAA "General Solar Position Calculations" formülleri (paket yok).
 * Kaynak: NOAA Global Monitoring Laboratory, solar calculator / spreadsheet (Meeus tabanlı).
 * Zenit 90.833°: ufukta kırılma + güneş yarıçapı; "resmî" gün batımı (timeanddate ile aynı tanım).
 * Doğruluk: orta enlemlerde ±1 dk. Kutup gecesi/gündüzü olan yerde null döner.
 */

const R = Math.PI / 180;

/** Julian yüzyılı (J2000.0'dan beri), UTC ms'den. */
function jYuzyil(ms: number): number {
  const jd = ms / 864e5 + 2440587.5;
  return (jd - 2451545) / 36525;
}

/** O andaki güneş deklinasyonu (derece) ve zaman denklemi (dakika). */
function gunesKonumu(ms: number): { dekl: number; zd: number } {
  const T = jYuzyil(ms);
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360; // ortalama boylam
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T); // ortalama anomali
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T); // yörünge basıklığı
  const C =
    Math.sin(M * R) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M * R) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M * R) * 0.000289;
  const gercekBoylam = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const gorunurBoylam = gercekBoylam - 0.00569 - 0.00478 * Math.sin(omega * R);
  const egim0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const egim = egim0 + 0.00256 * Math.cos(omega * R);
  const dekl = Math.asin(Math.sin(egim * R) * Math.sin(gorunurBoylam * R)) / R;
  const y = Math.tan((egim / 2) * R) ** 2;
  const zd =
    (4 / R) *
    (y * Math.sin(2 * L0 * R) -
      2 * e * Math.sin(M * R) +
      4 * e * y * Math.sin(M * R) * Math.cos(2 * L0 * R) -
      0.5 * y * y * Math.sin(4 * L0 * R) -
      1.25 * e * e * Math.sin(2 * M * R));
  return { dekl, zd };
}

/** Gün batımı saat açısı (derece); kutup gecesi/gündüzü ise null. */
function saatAcisi(enlem: number, dekl: number): number | null {
  const c =
    Math.cos(90.833 * R) / (Math.cos(enlem * R) * Math.cos(dekl * R)) - Math.tan(enlem * R) * Math.tan(dekl * R);
  if (c < -1 || c > 1) return null;
  return Math.acos(c) / R;
}

/** Verilen UTC takvim gününün (gunMs = o günün 00:00 UTC'si) güneş gününde gün batımı anı (UTC ms).
 *  Boylam doğu artı. Batı boylamlarında sonuç ertesi UTC gününe taşabilir; bu doğru: o yerin aynı yerel günüdür. */
export function gunBatimiAni(gunMs: number, enlem: number, boylam: number): number | null {
  let t = gunMs + (720 - 4 * boylam) * 60000; // ilk tahmin: yerel güneş öğlesi
  for (let i = 0; i < 3; i++) {
    const { dekl, zd } = gunesKonumu(t);
    const ha = saatAcisi(enlem, dekl);
    if (ha === null) return null;
    t = gunMs + (720 - 4 * boylam - zd + 4 * ha) * 60000;
  }
  return Math.round(t);
}

/** [bas, son] aralığındaki gün batımları (UTC ms), artan sırada. */
export function gunBatimlari(bas: number, son: number, enlem: number, boylam: number): number[] {
  const gun = 864e5;
  const ilk = Math.floor(bas / gun) * gun - gun;
  const out: number[] = [];
  for (let g = ilk; g <= son + gun; g += gun) {
    const t = gunBatimiAni(g, enlem, boylam);
    if (t !== null && t >= bas && t <= son) out.push(t);
  }
  return out;
}
