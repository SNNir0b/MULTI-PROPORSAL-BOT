import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { AppDataSource } from '../../database/dataSource';
import { UserStats } from '../../database/entities/UserStats';

const command: Command = {
    name: 'rps',
    description: 'Play Rock Paper Scissors',
    category: 'Games',
    slashBuilder: new SlashCommandBuilder()
        .setName('rps')
        .setDescription('Play Rock Paper Scissors')
        .addStringOption(option =>
            option.setName('choice')
                .setDescription('Rock, Paper, or Scissors')
                .addChoices(
                    { name: 'Rock', value: 'rock' },
                    { name: 'Paper', value: 'paper' },
                    { name: 'Scissors', value: 'scissors' }
                )
                .setRequired(true)
        ) as any,

    async execute(ctx: CommandContext) {
        const choice = ctx.type === 'slash' ? ctx.args[0] : ctx.args[0];
        const validChoices = ['rock', 'paper', 'scissors'];

        if (!choice || !validChoices.includes(choice.toLowerCase())) {
            await ctx.reply({ content: 'Please choose rock, paper, or scissors!', ephemeral: true });
            return;
        }

        const botChoice = validChoices[Math.floor(Math.random() * validChoices.length)];
        let result = 'draw';

        if (choice === botChoice) result = 'draw';
        else if (
            (choice === 'rock' && botChoice === 'scissors') ||
            (choice === 'paper' && botChoice === 'rock') ||
            (choice === 'scissors' && botChoice === 'paper')
        ) result = 'win';
        else result = 'loss';

        // Update Stats
        const repo = AppDataSource.getRepository(UserStats);
        let stats = await repo.findOne({ where: { userId: ctx.member.id } });
        if (!stats) {
            stats = repo.create({ userId: ctx.member.id, wins: 0, losses: 0, draws: 0, gamesPlayed: 0 });
        }

        stats.gamesPlayed++;
        if (result === 'win') stats.wins++;
        else if (result === 'loss') stats.losses++;
        else stats.draws++;

        await repo.save(stats);

        const embed = new EmbedBuilder()
            .setTitle('Rock Paper Scissors')
            .setDescription(`You chose **${choice}**\nI chose **${botChoice}**`)
            .setColor(result === 'win' ? '#00ff00' : result === 'loss' ? '#ff0000' : '#ffff00')
            .setTimestamp()
            .setFooter({
                text: `${result === 'win' ? 'You won!' : result === 'loss' ? 'You lost!' : 'It\'s a draw!'} • Requested by ${ctx.member.user.username}`,
                iconURL: ctx.member.user.displayAvatarURL()
            });

        await ctx.reply({ embeds: [embed] });
    }
};

export default command;
