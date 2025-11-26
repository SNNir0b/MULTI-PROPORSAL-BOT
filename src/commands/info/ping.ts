import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'ping',
    description: 'Check the bot\'s latency',
    category: 'Information',
    slashBuilder: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Check the bot\'s latency'),

    async execute(ctx: CommandContext) {
        const start = Date.now();
        const msg = await ctx.reply({ content: 'Pinging...', fetchReply: true });
        const end = Date.now();

        const embed = new EmbedBuilder()
            .setTitle('Pong! 🏓')
            .addFields(
                { name: 'Bot Latency', value: `${end - start}ms`, inline: true },
                { name: 'API Latency', value: `${Math.round(ctx.client.ws.ping)}ms`, inline: true }
            )
            .setColor('#00ff00')
            .setTimestamp()
            .setFooter({
                text: `Requested by ${ctx.member.user.username}`,
                iconURL: ctx.member.user.displayAvatarURL()
            });

        if (ctx.type === 'slash') {
            await ctx.editReply({ content: null, embeds: [embed] });
        } else {
            await msg.edit({ content: null, embeds: [embed] });
        }
    }
};

export default command;
