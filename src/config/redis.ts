/**
 * Shared Redis client (lazy init, used by quota + OTP + captcha services).
 *
 * Why this module?
 * - Avoids creating multiple Redis connections (one per service).
 * - Centralizes error handling and connection management.
 * - Provides a single `getRedis()` helper that callers can `await`.
 */
import { createClient, type RedisClientType } from 'redis';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

/** Đang chạy trong `node --test`: kết nối Redis không được giữ tiến trình sống. */
const TRONG_TEST = !!process.env.NODE_TEST_CONTEXT;
/** Bộ test chạy với CSDL thật thì bắt buộc có Redis: thiếu là báo lỗi thay vì nối lại mãi. Test đơn vị (CI, không Redis) giữ như cũ. */
const TEST_CAN_REDIS = TRONG_TEST && process.env.WORK_DB_TEST === '1';

let _redis: RedisClientType | null = null;
let _connecting: Promise<RedisClientType> | null = null;

/**
 * Returns a connected Redis client. Safe to call from anywhere.
 * Connection is established lazily on first use.
 */
export async function getRedis(): Promise<RedisClientType> {
  if (_redis && _redis.isOpen) return _redis;

  if (_connecting) return _connecting;

  _connecting = (async () => {
    const client: RedisClientType = createClient({
      socket: {
        host: config.redisHost,
        port: config.redisPort,
        // Auto-reconnect with exponential backoff
        reconnectStrategy: (retries) => (TEST_CAN_REDIS && retries > 3 ? new Error('Không có Redis để chạy test') : Math.min(retries * 50, 2000)),
      },
      password: config.redisPassword || undefined,
      database: config.redisDb,
    });

 client.on('error', (err: Error) => {
 logger.error('redis client error', { error: err.message });
 });
 client.on('reconnecting', () => {
 logger.warn('redis reconnecting');
 });
 client.on('ready', () => {
 logger.info('redis connection ready');
 });

    try {
      await client.connect();
    } catch (e) {
      _connecting = null; // lần gọi sau được thử lại, không ôm mãi một lời hứa đã hỏng
      throw e;
    }
    if (TRONG_TEST) client.unref();
    _redis = client;
    _connecting = null;
    return client;
  })();

  return _connecting;
}

/**
 * Ping Redis to check connectivity. Returns true if PONG received.
 */
export async function pingRedis(): Promise<boolean> {
  try {
    const r = await getRedis();
    return (await r.ping()) === 'PONG';
  } catch {
    return false;
  }
}

/**
 * Graceful shutdown — call from process exit handlers.
 */
export async function closeRedis(): Promise<void> {
  if (_redis && _redis.isOpen) {
    // Trong test, kết nối đã `unref`: nếu nó là thứ cuối cùng còn mở thì tiến trình hết việc trước khi QUIT được trả lời, và `node --test` báo
    // "Promise resolution is still pending". Giữ lại cho tới khi đóng xong.
    if (TRONG_TEST) _redis.ref();
    await _redis.quit();
    _redis = null;
  }
}
