import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { TicketSystem } from '../../systems/TicketSystem';

const command: Command = {
    name: 'ticket-setup',
    description: 'Setup the ticket system',
    category: 'Tickets',
    permissions: [PermissionFlagsBits.Administrator],
    slashBuilder: new SlashCommandBuilder()
        .setName('ticket-setup')
        .setDescription('Setup the ticket system (creates Tickets category and channel)'),

    async execute(ctx: CommandContext) {
        await TicketSystem.setup(ctx.guild);
        await ctx.reply({ content: 'Ticket system setup complete! Created "Tickets" category and "tickets" channel.', ephemeral: true });
    }
};

export default command;
