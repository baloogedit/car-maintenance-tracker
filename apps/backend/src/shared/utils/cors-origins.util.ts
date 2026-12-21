// A CORS_ORIGINS kornyezeti valtozo (vesszovel elvalasztott lista) feldolgozasa.
// Ures vagy hianyzo ertek = barmely origin (true): fejlesztes kozben a webes app
// barmilyen porton futhat. A token a fejlecben jon (nem cookie), ezert ez nem ad
// hozzaferest; elesben erdemes a pontos cimet megadni.
export function parseCorsOrigins(value: string | undefined): string[] | true {
  const origins = (value ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return origins.length > 0 ? origins : true;
}
