import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'queue',
    description: 'Show the music queue',
    category: 'Music',
    slashBuilder: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('Show the music queue'),

    async execute(ctx: CommandContext) {
        const queue = ctx.client.musicHandler.queue.get(ctx.guild.id);

        if (!queue || queue.length === 0) {
            await ctx.reply({ content: 'Queue is empty.' });
            return;
        }

        const embed = new EmbedBuilder()
            .setTitle('Music Queue')
            .setDescription(queue.map((t: any, i: number) => `${i + 1}. ${t.info.title}`).join('\n').slice(0, 4096))
            .setColor('#0099ff')
            .setTimestamp()
            .setFooter({
                text: `Requested by ${ctx.member.user.username}`,
                iconURL: ctx.member.user.displayAvatarURL()
            });

        await ctx.reply({ embeds: [embed] });
    }
};

export default command;
