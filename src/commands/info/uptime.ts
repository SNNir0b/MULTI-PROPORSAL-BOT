import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'uptime',
    description: 'Check the bot\'s uptime',
    category: 'Information',
    slashBuilder: new SlashCommandBuilder()
        .setName('uptime')
        .setDescription('Check the bot\'s uptime'),

    async execute(ctx: CommandContext) {
        const uptime = process.uptime();
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor(uptime / 3600) % 24;
        const minutes = Math.floor(uptime / 60) % 60;
        const seconds = Math.floor(uptime % 60);

        const embed = new EmbedBuilder()
            .setTitle('Bot Uptime ⏱️')
            .setDescription(`${days}d ${hours}h ${minutes}m ${seconds}s`)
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
