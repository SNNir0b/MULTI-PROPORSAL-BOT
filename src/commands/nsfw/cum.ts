import { Command, CommandContext } from '../../structures/Command';
import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getNSFWImage } from '../../utils/nsfw';

const command: Command = {
    name: 'cum',
    description: 'NSFW cum content',
    category: 'nsfw',
    slashBuilder: new SlashCommandBuilder()
        .setName('cum')
        .setDescription('NSFW cum content')
        .setNSFW(true),
    async execute(ctx: CommandContext) {
        try {
            const imageUrl = await getNSFWImage('cum');
            
            const embed = new EmbedBuilder()
                .setTitle(' CUM')
                .setImage(imageUrl)
                .setColor('#ff69b4')
                .setFooter({ text: 'Powered by nsfwhub' });

            await ctx.reply({ embeds: [embed] });
        } catch (error) {
            console.error('NSFW API error:', error);
            await ctx.reply({ content: 'Failed to fetch image. Please try again.', ephemeral: true });
        }
    }
};

export default command;
