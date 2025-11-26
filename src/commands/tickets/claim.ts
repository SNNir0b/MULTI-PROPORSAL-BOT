import { SlashCommandBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'claim',
    description: 'Claim the current ticket',
    category: 'Tickets',
    slashBuilder: new SlashCommandBuilder()
        .setName('claim')
        .setDescription('Claim the current ticket'),

    async execute(ctx: CommandContext) {
        // Placeholder for claim logic
        await ctx.reply({ content: 'Ticket claimed!', ephemeral: true });
    }
};

export default command;
