import { SlashCommandBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'play',
    description: 'Play a song',
    category: 'Music',
    slashBuilder: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Play a song')
        .addStringOption(option =>
            option.setName('query')
                .setDescription('Song name or URL')
                .setRequired(true)
        ) as any,

    async execute(ctx: CommandContext) {
        const query = ctx.type === 'slash' ? ctx.args[0] : ctx.args.join(' ');

        if (!query) {
            await ctx.reply({ content: 'Please provide a query!', ephemeral: true });
            return;
        }

        await ctx.reply({ content: 'Searching...', ephemeral: true });
        const result = await ctx.client.musicHandler.play(ctx.member, query, ctx.channel);
        await ctx.send({ content: result });
    }
};

export default command;
