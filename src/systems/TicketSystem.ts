import { ChannelType, Guild, PermissionFlagsBits, TextChannel, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import { AppDataSource } from '../database/dataSource';
import { Ticket } from '../database/entities/Ticket';
import { TicketConfig } from '../database/entities/TicketConfig';

export class TicketSystem {
    public static async setup(guild: Guild) {
        const configRepo = AppDataSource.getRepository(TicketConfig);
        let config = await configRepo.findOne({ where: { guildId: guild.id } });

        if (!config) {
            config = configRepo.create({ guildId: guild.id });
        }

        // 1. Create or Find Category
        let category = guild.channels.cache.find(c => c.name === 'Tickets' && c.type === ChannelType.GuildCategory);
        if (!category) {
            category = await guild.channels.create({
                name: 'Tickets',
                type: ChannelType.GuildCategory,
            });
        }

        config.categoryId = category.id;
        config.nextTicketNumber = config.nextTicketNumber || 1;
        await configRepo.save(config);

        // 2. Create or Find Ticket Channel
        let ticketChannel = guild.channels.cache.find(c => c.name === 'tickets' && c.parentId === category?.id) as TextChannel;
        if (!ticketChannel) {
            ticketChannel = await guild.channels.create({
                name: 'tickets',
                type: ChannelType.GuildText,
                parent: category.id,
                permissionOverwrites: [
                    {
                        id: guild.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
                        deny: [PermissionFlagsBits.SendMessages],
                    }
                ]
            });
        }

        // 3. Send Setup Message
        const embed = new EmbedBuilder()
            .setTitle('Support Tickets')
            .setDescription('Click the button below to open a ticket.')
            .setColor('#00ff00')
            .setTimestamp()
            .setFooter({ text: 'Ticket System' });

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('ticket_create')
                    .setLabel('Create Ticket')
                    .setEmoji('📩')
                    .setStyle(ButtonStyle.Primary)
            );

        // Check if message already exists to avoid duplicates (optional, but good practice)
        // For now, just send it.
        await ticketChannel.send({ embeds: [embed], components: [row] });

        return ticketChannel;
    }

    public static async createTicket(guild: Guild, memberId: string) {
        const configRepo = AppDataSource.getRepository(TicketConfig);
        const config = await configRepo.findOne({ where: { guildId: guild.id } });

        if (!config || !config.categoryId) return null;

        const ticketNumber = config.nextTicketNumber;
        config.nextTicketNumber++;
        await configRepo.save(config);

        const ticketName = `ticket-${ticketNumber.toString().padStart(4, '0')}`;
        const category = guild.channels.cache.get(config.categoryId);

        if (!category) return null;

        const permissionOverwrites: any[] = [
            {
                id: guild.id,
                deny: [PermissionFlagsBits.ViewChannel],
            },
            {
                id: memberId,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
            },
        ];

        // Add staff roles
        if (config.staffRoles && config.staffRoles.length > 0) {
            for (const roleId of config.staffRoles) {
                permissionOverwrites.push({
                    id: roleId,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
                });
            }
        }

        const channel = await guild.channels.create({
            name: ticketName,
            type: ChannelType.GuildText,
            parent: category.id,
            permissionOverwrites: permissionOverwrites,
        });

        // Save Ticket
        const ticketRepo = AppDataSource.getRepository(Ticket);
        const ticket = ticketRepo.create({
            ticketNumber: ticketNumber,
            guildId: guild.id,
            channelId: channel.id,
            creatorId: memberId,
            status: 'OPEN',
        });
        await ticketRepo.save(ticket);

        // Send Initial Message
        const member = await guild.members.fetch(memberId).catch(() => null);
        const createdAt = new Date();

        const embed = new EmbedBuilder()
            .setAuthor({
                name: `${member?.user.username || 'Unknown'}`,
                iconURL: member?.user.displayAvatarURL()
            })
            .setTitle(`🎫 Support Ticket #${ticketNumber.toString().padStart(4, '0')}`)
            .setDescription(`Welcome <@${memberId}>! Thank you for reaching out to our support team.\n\n**📋 Instructions:**\n• Please describe your issue in detail\n• Our staff will respond as soon as possible\n• Use the buttons below to manage this ticket\n• You will receive a transcript when the ticket is closed`)
            .addFields(
                { name: '📊 Status', value: '🟢 Open', inline: true },
                { name: '🆔 Ticket ID', value: `#${ticketNumber.toString().padStart(4, '0')}`, inline: true },
                { name: '📅 Created', value: `<t:${Math.floor(createdAt.getTime() / 1000)}:R>`, inline: true }
            )
            .setColor('#00ff00')
            .setTimestamp()
            .setFooter({
                text: `Ticket System • ${guild.name}`,
                iconURL: guild.iconURL() || undefined
            });

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder().setCustomId('ticket_close').setLabel('Close').setStyle(ButtonStyle.Danger),
            );

        await channel.send({ content: `<@${memberId}>`, embeds: [embed], components: [row] });

        return channel;
    }

    public static async closeTicket(channel: TextChannel, closerId: string) {
        const ticketRepo = AppDataSource.getRepository(Ticket);
        const ticket = await ticketRepo.findOne({ where: { channelId: channel.id } });

        if (!ticket) return;

        ticket.status = 'CLOSED';
        ticket.closedAt = new Date();
        await ticketRepo.save(ticket);

        // Rename channel
        await channel.setName(`closed-${ticket.ticketNumber.toString().padStart(4, '0')}`);

        // Hide from creator
        await channel.permissionOverwrites.edit(ticket.creatorId, { ViewChannel: false });

        const embed = new EmbedBuilder()
            .setTitle('Ticket Closed')
            .setDescription(`Ticket closed by <@${closerId}>.`)
            .setColor('#ffff00');

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder().setCustomId('ticket_transcript').setLabel('Transcript').setEmoji('📜').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('ticket_open').setLabel('Open').setEmoji('🔓').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId('ticket_delete').setLabel('Delete').setEmoji('⛔').setStyle(ButtonStyle.Danger)
            );

        await channel.send({ embeds: [embed], components: [row] });
    }

    public static async reopenTicket(channel: TextChannel, openerId: string) {
        const ticketRepo = AppDataSource.getRepository(Ticket);
        const ticket = await ticketRepo.findOne({ where: { channelId: channel.id } });

        if (!ticket) return;

        ticket.status = 'OPEN';
        await ticketRepo.save(ticket);

        // Rename channel
        await channel.setName(`ticket-${ticket.ticketNumber.toString().padStart(4, '0')}`);

        // Show to creator
        await channel.permissionOverwrites.edit(ticket.creatorId, { ViewChannel: true });

        const embed = new EmbedBuilder()
            .setTitle('Ticket Reopened')
            .setDescription(`Ticket reopened by <@${openerId}>.`)
            .setColor('#00ff00');

        await channel.send({ embeds: [embed] });
    }

    public static async deleteTicket(channel: TextChannel) {
        const ticketRepo = AppDataSource.getRepository(Ticket);
        const ticket = await ticketRepo.findOne({ where: { channelId: channel.id } });

        if (ticket) {
            // Could delete from DB or keep for history. Let's keep it but maybe mark deleted? 
            // For now, just delete channel.
        }
        await channel.delete();
    }



    public static async generateTranscript(channel: TextChannel): Promise<string> {
        const messages = await channel.messages.fetch({ limit: 100 });
        const lines = messages.reverse().map(m => {
            return `[${m.createdAt.toLocaleString()}] ${m.author.tag}: ${m.content}`;
        });
        return lines.join('\n');
    }
}
