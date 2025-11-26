import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { AppDataSource } from '../../database/dataSource';
import { UserStats } from '../../database/entities/UserStats';

const command: Command = {
    name: 'coinflip',
    description: 'Flip a coin',
    category: 'Games',
    slashBuilder: new SlashCommandBuilder()
        .setName('coinflip')
        .setDescription('Flip a coin')
        .addStringOption(option =>
            option.setName('choice')
                .setDescription('Heads or Tails')
                .addChoices(
                    { name: 'Heads', value: 'heads' },
                    { name: 'Tails', value: 'tails' }
                )
                .setRequired(true)
        ) as any,

    async execute(ctx: CommandContext) {
        const choice = ctx.type === 'slash' ? ctx.args[0] : ctx.args[0];

        if (!choice || !['heads', 'tails'].includes(choice.toLowerCase())) {
            await ctx.reply({ content: 'Please choose heads or tails!', ephemeral: true });
            return;
        }

        const result = Math.random() < 0.5 ? 'heads' : 'tails';
        const won = choice.toLowerCase() === result;

        // Update Stats
        const repo = AppDataSource.getRepository(UserStats);
        let stats = await repo.findOne({ where: { userId: ctx.member.id } });
        if (!stats) {
            stats = repo.create({ userId: ctx.member.id, wins: 0, losses: 0, draws: 0, gamesPlayed: 0 });
        }

        stats.gamesPlayed++;
        if (won) stats.wins++;
        else stats.losses++;

        await repo.save(stats);

        const embed = new EmbedBuilder()
            .setTitle('Coinflip')
            .setDescription(`You chose **${choice}** and the coin landed on **${result}**!`)
            .setColor(won ? '#00ff00' : '#ff0000')
            .setTimestamp()
            .setFooter({
                text: `${won ? 'You won!' : 'You lost!'} • Requested by ${ctx.member.user.username}`,
                iconURL: ctx.member.user.displayAvatarURL()
            });

        await ctx.reply({ embeds: [embed] });
    }
};

export default command;
