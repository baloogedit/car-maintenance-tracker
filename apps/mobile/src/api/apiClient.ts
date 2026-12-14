import {API_BASE_URL} from '@/constants/apiConfig';
import {useAuthStore} from '@/store/useAuthStore';
import type {AuthTokens} from '@/types/auth.types';

// Kozos HTTP kliens: Bearer tokent tesz a keresre, es ha az access token lejart
// (401), egyszer uj tokenpart ker a refresh tokennel, majd ujrakuldi a kerest.
// Ha a refresh sem sikerul, a munkamenet lejart -> kijelentkeztetes.

// A code a backend hibakodja (pl. VEHICLE_NOT_FOUND, lasd a backend
// shared/errors/error-code.enum.ts), vagy a kliense: NETWORK_ERROR, SESSION_EXPIRED,
// HTTP (kod nelkuli valasz). A felhasznalonak szolo szoveget az errorMessage() adja
// (utils/errorMessage.ts) a beallitott nyelven; a message csak fejlesztoi segitseg.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: FieldError[],
  ) {
    super(message);
  }
}

// VALIDATION_FAILED eseten a hibas mezok es a megsertett szabalyok (pl. isEmail).
export interface FieldError {
  field: string;
  rules: string[];
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean; // false = publikus vegpont (login, register, refresh, logout)
}

let refreshInFlight: Promise<boolean> | null = null;

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {auth = true} = options;
  let response = await send(path, options);

  if (response.status === 401 && auth) {
    const refreshed = await refreshTokens();
    if (!refreshed) {
      await useAuthStore.getState().clearSession();
      throw new ApiError(401, 'SESSION_EXPIRED', 'A munkamenet lejart.');
    }
    response = await send(path, options);
  }

  if (!response.ok) {
    throw await readError(response);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

async function send(path: string, {method = 'GET', body, auth = true}: RequestOptions) {
  const headers: Record<string, string> = {Accept: 'application/json'};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const accessToken = useAuthStore.getState().tokens?.accessToken;
  if (auth && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', `A szerver nem erheto el (${API_BASE_URL}).`);
  }
}

// Egyszerre tobb 401-es keres is johet: ilyenkor csak egy refresh fusson, mert a
// refresh token egyszer hasznalhato (a masodik hasznalat mindent visszavonna).
function refreshTokens(): Promise<boolean> {
  refreshInFlight ??= doRefresh().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function doRefresh(): Promise<boolean> {
  const refreshToken = useAuthStore.getState().tokens?.refreshToken;
  if (!refreshToken) {
    return false;
  }
  try {
    const response = await send('/auth/refresh', {
      method: 'POST',
      body: {refreshToken},
      auth: false,
    });
    if (!response.ok) {
      return false;
    }
    await useAuthStore.getState().setTokens((await response.json()) as AuthTokens);
    return true;
  } catch {
    return false;
  }
}

// A backend hibavalasza: {statusCode, code, message: string | string[], fields?}.
// Kod nelkuli valasz (pl. ismeretlen utvonal) is johet: az 'HTTP' kodot kap.
async function readError(response: Response): Promise<ApiError> {
  let data: {code?: string; message?: string | string[]; fields?: FieldError[]} = {};
  try {
    data = (await response.json()) as typeof data;
  } catch {
    // nem JSON valasz
  }
  const message = Array.isArray(data.message) ? data.message.join('\n') : (data.message ?? '');
  return new ApiError(response.status, data.code ?? 'HTTP', message, data.fields);
}
