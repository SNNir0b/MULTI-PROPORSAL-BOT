import { SlashCommandBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { TicketSystem } from '../../systems/TicketSystem';

const command: Command = {
    name: 'close',
    description: 'Close the current ticket',
    category: 'Tickets',
    slashBuilder: new SlashCommandBuilder()
        .setName('close')
        .setDescription('Close the current ticket'),

    async execute(ctx: CommandContext) {
        if (!ctx.channel.isTextBased()) return;

        // In a real bot, we'd check if this channel is actually a ticket in DB
        await TicketSystem.closeTicket(ctx.channel as any, ctx.member.id);
    }
};

export default command;
