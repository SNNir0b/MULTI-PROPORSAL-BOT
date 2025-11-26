import { Command, CommandContext } from '../../structures/Command';
import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getNSFWImage } from '../../utils/nsfw';

const command: Command = {
    name: 'paizuri',
    description: 'NSFW paizuri content',
    category: 'nsfw',
    slashBuilder: new SlashCommandBuilder()
        .setName('paizuri')
        .setDescription('NSFW paizuri content')
        .setNSFW(true),
    async execute(ctx: CommandContext) {
        try {
            const imageUrl = await getNSFWImage('paizuri');
            
            const embed = new EmbedBuilder()
                .setTitle(' PAIZURI')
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
