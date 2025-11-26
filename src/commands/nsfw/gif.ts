import { Command, CommandContext } from '../../structures/Command';
import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getNSFWImage } from '../../utils/nsfw';

const command: Command = {
    name: 'gif',
    description: 'NSFW gif content',
    category: 'nsfw',
    slashBuilder: new SlashCommandBuilder()
        .setName('gif')
        .setDescription('NSFW gif content')
        .setNSFW(true),
    async execute(ctx: CommandContext) {
        try {
            const imageUrl = await getNSFWImage('gif');
            
            const embed = new EmbedBuilder()
                .setTitle(' GIF')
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
