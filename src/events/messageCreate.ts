import { Message, TextBasedChannel } from 'discord.js';
import { ExtendedClient } from '../structures/Client';
import { CommandParser } from '../utils/CommandParser';

export default {
    name: 'messageCreate',
    run: async (client: ExtendedClient, message: Message) => {
        if (message.author.bot) return;

        const parsed = CommandParser.parse(message);
        if (!parsed) return;

        const command = client.commands.get(parsed.name) || client.commands.get(client.aliases.get(parsed.name) || '');

        if (command) {
            await client.commandHandler.executeCommand(command, {
                client,
                type: 'prefix',
                member: message.member!,
                channel: message.channel,
                guild: message.guild!,
                args: parsed.args,
                reply: (content) => message.reply(content),
                editReply: (content) => {
                    if ('send' in message.channel) {
                        return (message.channel as any).send(content);
                    }
                    return Promise.resolve();
                },
                send: (content) => {
                    if ('send' in message.channel) {
                        return (message.channel as any).send(content);
                    }
                    return Promise.resolve();
                }
            });
        }
    }
};
