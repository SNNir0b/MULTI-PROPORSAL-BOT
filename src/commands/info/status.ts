import { SlashCommandBuilder, EmbedBuilder, version as djsVersion } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import * as os from 'os';

const command: Command = {
    name: 'status',
    description: 'Check the bot\'s status',
    category: 'Information',
    slashBuilder: new SlashCommandBuilder()
        .setName('status')
        .setDescription('Check the bot\'s status'),

    async execute(ctx: CommandContext) {
        const memoryUsage = process.memoryUsage();
        const totalMem = os.totalmem();
        const freeMem = os.freemem();

        const embed = new EmbedBuilder()
            .setTitle('Bot Status 📊')
            .addFields(
                { name: 'System', value: `${os.type()} ${os.release()} (${os.arch()})`, inline: true },
                { name: 'Node.js', value: process.version, inline: true },
                { name: 'Discord.js', value: djsVersion, inline: true },
                { name: 'Memory (Heap)', value: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: 'Memory (RSS)', value: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: 'System Memory', value: `${((totalMem - freeMem) / 1024 / 1024).toFixed(2)} / ${(totalMem / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: 'Guilds', value: ctx.client.guilds.cache.size.toString(), inline: true },
                { name: 'Users', value: ctx.client.users.cache.size.toString(), inline: true }
            )
            .setColor('#ffff00')
            .setTimestamp()
            .setFooter({
                text: `Requested by ${ctx.member.user.username}`,
                iconURL: ctx.member.user.displayAvatarURL()
            });

        await ctx.reply({ embeds: [embed] });
    }
};

export default command;
