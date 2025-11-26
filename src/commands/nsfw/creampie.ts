import { Command, CommandContext } from '../../structures/Command';
import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getNSFWImage } from '../../utils/nsfw';

const command: Command = {
    name: 'creampie',
    description: 'NSFW creampie content',
    category: 'nsfw',
    slashBuilder: new SlashCommandBuilder()
        .setName('creampie')
        .setDescription('NSFW creampie content')
        .setNSFW(true),
    async execute(ctx: CommandContext) {
        try {
            const imageUrl = await getNSFWImage('creampie');
            
            const embed = new EmbedBuilder()
                .setTitle(' CREAMPIE')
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
