import { SlashCommandBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'stop',
    description: 'Stop music and clear queue',
    category: 'Music',
    slashBuilder: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Stop music and clear queue'),

    async execute(ctx: CommandContext) {
        await ctx.client.musicHandler.stop(ctx.guild.id);
        await ctx.reply({ content: 'Stopped!' });
    }
};

export default command;
