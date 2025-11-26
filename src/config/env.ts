import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../../.env') });

export const Env = {
    DISCORD_TOKEN: process.env.DISCORD_TOKEN || '',
    DATABASE_URL: process.env.DATABASE_URL || 'database.sqlite',
    LAVALINK_HOST: process.env.LAVALINK_HOST || 'localhost',
    LAVALINK_PORT: parseInt(process.env.LAVALINK_PORT || '2333'),
    LAVALINK_PASSWORD: process.env.LAVALINK_PASSWORD || 'youshallnotpass',
    PREFIX: process.env.PREFIX || '.',
    OWNER_IDS: (process.env.OWNER_IDS || '').split(','),
};
