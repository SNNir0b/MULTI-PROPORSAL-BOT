import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { AppDataSource } from '../../database/dataSource';
import { UserStats } from '../../database/entities/UserStats';

const command: Command = {
    name: 'stats',
    description: 'View your game statistics',
    category: 'Games',
    slashBuilder: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('View your game statistics'),

    async execute(ctx: CommandContext) {
        const repo = AppDataSource.getRepository(UserStats);
        const stats = await repo.findOne({ where: { userId: ctx.member.id } });

        if (!stats) {
            await ctx.reply({ content: 'You have no game statistics yet!', ephemeral: true });
            return;
        }

        const embed = new EmbedBuilder()
            .setTitle(`Stats for ${ctx.member.user.username}`)
            .addFields(
                { name: 'Games Played', value: stats.gamesPlayed.toString(), inline: true },
                { name: 'Wins', value: stats.wins.toString(), inline: true },
                { name: 'Losses', value: stats.losses.toString(), inline: true },
                { name: 'Draws', value: stats.draws.toString(), inline: true }
            )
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
