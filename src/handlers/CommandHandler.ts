import { Collection, REST, Routes, Client } from 'discord.js';
import { readdirSync } from 'fs';
import { join } from 'path';
import { ExtendedClient } from '../structures/Client';
import { Command, CommandContext } from '../structures/Command';
import { Env } from '../config/env';

export class CommandHandler {
    private client: ExtendedClient;
    public cooldowns: Collection<string, Collection<string, number>> = new Collection();

    constructor(client: ExtendedClient) {
        this.client = client;
    }

    public async loadCommands() {
        const commandsPath = join(__dirname, '../commands');
        try {
            // Check if directory exists first
            if (!require('fs').existsSync(commandsPath)) return;

            const commandFolders = readdirSync(commandsPath);

            for (const folder of commandFolders) {
                const folderPath = join(commandsPath, folder);
                // Check if it's a directory
                if (!require('fs').statSync(folderPath).isDirectory()) continue;

                const commandFiles = readdirSync(folderPath).filter(file => file.endsWith('.ts') || file.endsWith('.js'));

                for (const file of commandFiles) {
                    const filePath = join(folderPath, file);
                    const { default: command } = await import(filePath);

                    if (command && command.name) {
                        this.client.commands.set(command.name, command);
                        if (command.aliases) {
                            command.aliases.forEach((alias: string) => {
                                this.client.aliases.set(alias, command.name);
                            });
                        }
                        this.client.logger.info(`Loaded command: ${command.name}`);
                    }
                }
            }
        } catch (error) {
            this.client.logger.warn('No commands found or error loading commands:', error);
        }
    }

    public async registerSlashCommands() {
        const rest = new REST({ version: '10' }).setToken(Env.DISCORD_TOKEN);
        const commands = this.client.commands
            .filter(cmd => !!cmd.slashBuilder)
            .map(cmd => cmd.slashBuilder!.toJSON());

        try {
            this.client.logger.info('Started refreshing application (/) commands.');

            if (this.client.user) {
                await rest.put(
                    Routes.applicationCommands(this.client.user.id),
                    { body: commands },
                );
            }

            this.client.logger.info('Successfully reloaded application (/) commands.');
        } catch (error) {
            this.client.logger.error('Error registering slash commands:', error);
        }
    }

    public async executeCommand(command: Command, ctx: CommandContext) {
        // Cooldown Logic
        if (!this.cooldowns.has(command.name)) {
            this.cooldowns.set(command.name, new Collection());
        }

        const now = Date.now();
        const timestamps = this.cooldowns.get(command.name)!;
        const cooldownAmount = 5 * 1000; // 5 seconds

        if (timestamps.has(ctx.member.id)) {
            const expirationTime = timestamps.get(ctx.member.id)!;

            if (now < expirationTime) {
                const timeLeft = (expirationTime - now) / 1000;
                return ctx.reply({
                    content: `Wait ${timeLeft.toFixed(1)}s.`,
                    ephemeral: true
                });
            }
        }

        timestamps.set(ctx.member.id, now + cooldownAmount);
        setTimeout(() => timestamps.delete(ctx.member.id), cooldownAmount);

        // Permission Check
        if (command.permissions && command.permissions.length > 0) {
            if (!ctx.member.permissions.has(command.permissions)) {
                return ctx.reply({
                    content: `You do not have the required permissions to use this command.`,
                    ephemeral: true
                });
            }
        }

        try {
            // Permission checks could go here
            await command.execute(ctx);
        } catch (error) {
            this.client.logger.error(`Error executing command ${command.name}:`, error);
            await ctx.reply({ content: 'There was an error executing this command!', ephemeral: true });
        }
    }
}
