import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import { Shoukaku, Connectors } from 'shoukaku';
import { Command } from './Command';
import { Env } from '../config/env';
import { AppDataSource } from '../database/dataSource';
import { Logger } from '../utils/Logger';
import { CommandHandler } from '../handlers/CommandHandler';
import { MusicHandler } from '../handlers/MusicHandler';
import { join } from 'path';
import { readdirSync } from 'fs';

export class ExtendedClient extends Client {
    public commands: Collection<string, Command> = new Collection();
    public aliases: Collection<string, string> = new Collection();
    public shoukaku: Shoukaku;
    public logger: Logger;
    public commandHandler: CommandHandler;
    public musicHandler: MusicHandler;

    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessageReactions,
            ],
            partials: [Partials.Message, Partials.Channel, Partials.Reaction],
        });

        this.logger = new Logger();
        this.commandHandler = new CommandHandler(this);
        this.musicHandler = new MusicHandler(this);

        const Nodes = [{
            name: 'LocalNode',
            url: `${Env.LAVALINK_HOST}:${Env.LAVALINK_PORT}`,
            auth: Env.LAVALINK_PASSWORD
        }];

        this.shoukaku = new Shoukaku(new Connectors.DiscordJS(this), Nodes);

        this.setupShoukakuEvents();
    }

    private setupShoukakuEvents() {
        this.shoukaku.on('error', (name, error) => this.logger.error(`Lavalink Node ${name} error:`, error));
        this.shoukaku.on('close', (name, code, reason) => this.logger.warn(`Lavalink Node ${name} closed: ${code} ${reason}`));
        this.shoukaku.on('disconnect', (name, count) => this.logger.warn(`Lavalink Node ${name} disconnected. Retry: ${count}`));
        this.shoukaku.on('ready', (name) => this.logger.info(`Lavalink Node ${name} is ready`));
    }

    public async start() {
        try {
            await AppDataSource.initialize();
            this.logger.info('Database connected');

            await this.commandHandler.loadCommands();

            // Load Events
            const eventsPath = join(__dirname, '../events');
            if (require('fs').existsSync(eventsPath)) {
                const eventFiles = readdirSync(eventsPath).filter((file: string) => file.endsWith('.ts') || file.endsWith('.js'));

                for (const file of eventFiles) {
                    const filePath = join(eventsPath, file);
                    const { default: event } = await import(filePath);
                    if (event && event.name && event.run) {
                        this.on(event.name, event.run.bind(null, this));
                        this.logger.info(`Loaded event: ${event.name}`);
                    }
                }
            }

            await this.login(Env.DISCORD_TOKEN);
            this.logger.info('Bot logged in');
        } catch (error) {
            this.logger.error('Error starting bot:', error);
        }
    }
}
