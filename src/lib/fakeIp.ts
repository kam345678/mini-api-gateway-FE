import { SimCountry } from './simCountries';

const REPEAT_POOL_SIZE = 5;

/**
 * IpPool: จำ IP ที่ backend สุ่มให้ แยกตามประเทศ
 * - IP จริงสุ่มที่ backend (ตรงประเทศตาม GeoLite2) frontend ไม่สุ่มเองแล้ว
 * - mode "unique": ไม่ส่ง IP ไป ให้ backend สุ่มใหม่ทุกครั้ง
 * - mode "repeat": สะสม IP ที่ backend ให้มาจนครบ 5 ตัว แล้วสุ่มเลือกจาก pool ซ้ำ
 */
export class IpPool {
  private pools = new Map<string, string[]>();

  /** IP ที่จะส่งไปใน X-Sim-Ip หรือ undefined เพื่อให้ backend สุ่มใหม่ */
  pick(country: SimCountry, mode: 'unique' | 'repeat'): string | undefined {
    if (mode !== 'repeat') return undefined;
    const pool = this.pools.get(country.code) ?? [];
    if (pool.length < REPEAT_POOL_SIZE) return undefined;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /** บันทึก IP ที่ backend สุ่มให้ไว้ใช้ในโหมด repeat */
  remember(country: SimCountry, ip: string) {
    const pool = this.pools.get(country.code) ?? [];
    if (pool.length < REPEAT_POOL_SIZE && !pool.includes(ip)) {
      pool.push(ip);
      this.pools.set(country.code, pool);
    }
  }

  resetPool() {
    this.pools.clear();
  }
}
