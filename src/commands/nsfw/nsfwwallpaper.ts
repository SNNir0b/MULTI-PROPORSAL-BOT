import { Command, CommandContext } from '../../structures/Command';
import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getNSFWImage } from '../../utils/nsfw';

const command: Command = {
    name: 'nsfwwallpaper',
    description: 'NSFW nsfwwallpaper content',
    category: 'nsfw',
    slashBuilder: new SlashCommandBuilder()
        .setName('nsfwwallpaper')
        .setDescription('NSFW nsfwwallpaper content')
        .setNSFW(true),
    async execute(ctx: CommandContext) {
        try {
            const imageUrl = await getNSFWImage('nsfwwallpaper');
            
            const embed = new EmbedBuilder()
                .setTitle(' NSFWWALLPAPER')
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
