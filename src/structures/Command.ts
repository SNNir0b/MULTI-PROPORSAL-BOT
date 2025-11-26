import {
    ChatInputCommandInteraction,
    Message,
    SlashCommandBuilder,
    PermissionResolvable,
    Guild,
    GuildMember,
    TextBasedChannel
} from 'discord.js';
export interface CommandContext {
    client: import('./Client').ExtendedClient;
    type: 'slash' | 'prefix';
    member: GuildMember;
    channel: TextBasedChannel;
    guild: Guild;
    args: string[];
    reply(content: any): Promise<any>;
    editReply(content: any): Promise<any>;
    send(content: any): Promise<any>;
}

export interface Command {
    name: string;
    description: string;
    aliases?: string[];
    category: string;
    slashBuilder?: SlashCommandBuilder;
    permissions?: PermissionResolvable[];
    execute(ctx: CommandContext): Promise<void>;
}
