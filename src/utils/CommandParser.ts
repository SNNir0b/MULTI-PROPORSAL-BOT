import { Message } from 'discord.js';
import { Env } from '../config/env';

export class CommandParser {
    static parse(message: Message) {
        if (!message.content.startsWith(Env.PREFIX)) return null;

        const args = message.content.slice(Env.PREFIX.length).trim().split(/ +/);
        const commandName = args.shift()?.toLowerCase();

        if (!commandName) return null;

        return {
            name: commandName,
            args,
        };
    }
}
