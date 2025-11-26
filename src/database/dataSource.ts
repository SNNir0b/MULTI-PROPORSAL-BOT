import { DataSource } from 'typeorm';
import { Env } from '../config/env';
import { VoiceChannel } from './entities/VoiceChannel';
import { Ticket } from './entities/Ticket';
import { TicketConfig } from './entities/TicketConfig';
import { StatusSettings } from './entities/StatusSettings';
import { UserStats } from './entities/UserStats';
import { GuildConfig } from './entities/GuildConfig';
import { resolve } from 'path';

export const AppDataSource = new DataSource({
    type: 'better-sqlite3',
    database: Env.DATABASE_URL,
    synchronize: true,
    logging: false,
    entities: [VoiceChannel, Ticket, TicketConfig, StatusSettings, UserStats, GuildConfig],
    subscribers: [],
    migrations: [],
});
