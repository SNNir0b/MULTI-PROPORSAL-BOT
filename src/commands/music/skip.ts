import { SlashCommandBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'skip',
    description: 'Skip the current song',
    category: 'Music',
    slashBuilder: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('Skip the current song'),

    async execute(ctx: CommandContext) {
        await ctx.client.musicHandler.skip(ctx.guild.id);
        await ctx.reply({ content: 'Skipped!' });
    }
};

export default command;
