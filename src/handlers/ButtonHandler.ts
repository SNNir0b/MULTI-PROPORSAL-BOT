import { ButtonInteraction, PermissionFlagsBits, ActionRowBuilder, UserSelectMenuBuilder, UserSelectMenuInteraction, EmbedBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { ExtendedClient } from '../structures/Client';
import { AppDataSource } from '../database/dataSource';
import { VoiceChannel } from '../database/entities/VoiceChannel';
import { StatusSettings } from '../database/entities/StatusSettings';
import { InterfaceBuilder } from '../systems/InterfaceBuilder';
import { TicketSystem } from '../systems/TicketSystem';

export class ButtonHandler {
    public static async handle(client: ExtendedClient, interaction: ButtonInteraction) {
        const { customId, member, guild } = interaction;
        if (!member || !guild) return;

        if (customId.startsWith('jtc_')) {
            await this.handleJTC(interaction);
        } else if (customId.startsWith('status_')) {
            await this.handleStatus(interaction);
        } else if (customId.startsWith('ticket_')) {
            await this.handleTicket(interaction);
        }
    }

    public static async handleSelectMenu(client: ExtendedClient, interaction: UserSelectMenuInteraction) {
        if (interaction.customId === 'jtc_transfer_select') {
            const targetUserId = interaction.values[0];
            const voiceChannel = (interaction.member as any).voice.channel;

            if (!voiceChannel) return interaction.reply({ content: 'You must be in the voice channel!', ephemeral: true });

            const repo = AppDataSource.getRepository(VoiceChannel);
            const channelData = await repo.findOne({ where: { id: voiceChannel.id } });

            if (!channelData) return interaction.reply({ content: 'Channel not found in DB.', ephemeral: true });
            if (channelData.ownerId !== interaction.user.id) return interaction.reply({ content: 'You are not the owner.', ephemeral: true });

            channelData.ownerId = targetUserId;
            await repo.save(channelData);

            await interaction.reply({ content: `Ownership transferred to <@${targetUserId}>!`, ephemeral: true });

            // Resend Control Panel
            try {
                const newOwner = await interaction.guild?.members.fetch(targetUserId);
                if (newOwner) {
                    // Rename channel to new owner
                    try {
                        await voiceChannel.setName(`${newOwner.displayName}'s Channel`);
                    } catch (e) {
                        console.error('Failed to rename channel:', e);
                    }

                    const controlPanel = InterfaceBuilder.createControlPanel(newOwner);
                    if (voiceChannel.isTextBased()) {
                        await voiceChannel.send(controlPanel);
                    }
                }
            } catch (error) {
                console.error('Failed to resend control panel:', error);
            }
        } else if (interaction.customId === 'status_whitelist_select') {
            const voiceChannel = (interaction.member as any).voice.channel;
            if (!voiceChannel) return interaction.reply({ content: 'You must be in a voice channel!', ephemeral: true });

            const statusRepo = AppDataSource.getRepository(StatusSettings);
            let settings = await statusRepo.findOne({ where: { channelId: voiceChannel.id } });

            if (!settings) return interaction.reply({ content: 'No status settings found.', ephemeral: true });

            const selectedUsers = interaction.values;
            settings.whitelist = selectedUsers;
            await statusRepo.save(settings);

            await interaction.reply({ content: `Whitelist updated! ${selectedUsers.length} user(s) added.`, ephemeral: true });
        } else if (interaction.customId === 'status_blacklist_select') {
            const voiceChannel = (interaction.member as any).voice.channel;
            if (!voiceChannel) return interaction.reply({ content: 'You must be in a voice channel!', ephemeral: true });

            const statusRepo = AppDataSource.getRepository(StatusSettings);
            let settings = await statusRepo.findOne({ where: { channelId: voiceChannel.id } });

            if (!settings) return interaction.reply({ content: 'No status settings found.', ephemeral: true });

            const selectedUsers = interaction.values;
            settings.blacklist = selectedUsers;
            await statusRepo.save(settings);

            await interaction.reply({ content: `Blacklist updated! ${selectedUsers.length} user(s) added.`, ephemeral: true });
        } else if (interaction.customId === 'status_extraowner_select') {
            const voiceChannel = (interaction.member as any).voice.channel;
            if (!voiceChannel) return interaction.reply({ content: 'You must be in a voice channel!', ephemeral: true });

            const statusRepo = AppDataSource.getRepository(StatusSettings);
            let settings = await statusRepo.findOne({ where: { channelId: voiceChannel.id } });

            if (!settings) return interaction.reply({ content: 'No status settings found.', ephemeral: true });

            const selectedUsers = interaction.values;
            settings.extraOwners = selectedUsers;
            await statusRepo.save(settings);

            await interaction.reply({ content: `Extra owners updated! ${selectedUsers.length} user(s) added.`, ephemeral: true });
        } else if (interaction.customId === 'jtc_block_select') {
            const voiceChannel = (interaction.member as any).voice.channel;
            if (!voiceChannel) return interaction.reply({ content: 'You must be in the voice channel!', ephemeral: true });

            const repo = AppDataSource.getRepository(VoiceChannel);
            const channelData = await repo.findOne({ where: { id: voiceChannel.id } });
            if (!channelData) return interaction.reply({ content: 'Channel not found in DB.', ephemeral: true });
            if (channelData.ownerId !== interaction.user.id) return interaction.reply({ content: 'You are not the owner.', ephemeral: true });

            const targetUserId = interaction.values[0];

            // Block logic: Deny Connect permission
            await voiceChannel.permissionOverwrites.edit(targetUserId, { Connect: false });

            // Kick if in channel
            const targetMember = await voiceChannel.guild.members.fetch(targetUserId).catch(() => null);
            if (targetMember && targetMember.voice.channelId === voiceChannel.id) {
                await targetMember.voice.disconnect('Blocked from JTC');
            }

            await interaction.reply({ content: `Blocked <@${targetUserId}> from the channel.`, ephemeral: true });
        } else if (interaction.customId === 'jtc_kick_select') {
            const voiceChannel = (interaction.member as any).voice.channel;
            if (!voiceChannel) return interaction.reply({ content: 'You must be in the voice channel!', ephemeral: true });

            const repo = AppDataSource.getRepository(VoiceChannel);
            const channelData = await repo.findOne({ where: { id: voiceChannel.id } });
            if (!channelData) return interaction.reply({ content: 'Channel not found in DB.', ephemeral: true });
            if (channelData.ownerId !== interaction.user.id) return interaction.reply({ content: 'You are not the owner.', ephemeral: true });

            const targetUserId = interaction.values[0];
            const targetMember = await voiceChannel.guild.members.fetch(targetUserId).catch(() => null);

            if (targetMember && targetMember.voice.channelId === voiceChannel.id) {
                await targetMember.voice.disconnect('Kicked from JTC');
                await interaction.reply({ content: `Kicked <@${targetUserId}> from the channel.`, ephemeral: true });
            } else {
                await interaction.reply({ content: 'User is not in the channel.', ephemeral: true });
            }
        } else if (interaction.customId === 'jtc_unblock_select') {
            const voiceChannel = (interaction.member as any).voice.channel;
            if (!voiceChannel) return interaction.reply({ content: 'You must be in the voice channel!', ephemeral: true });

            const repo = AppDataSource.getRepository(VoiceChannel);
            const channelData = await repo.findOne({ where: { id: voiceChannel.id } });
            if (!channelData) return interaction.reply({ content: 'Channel not found in DB.', ephemeral: true });
            if (channelData.ownerId !== interaction.user.id) return interaction.reply({ content: 'You are not the owner.', ephemeral: true });

            const targetUserId = interaction.values[0];

            // Unblock logic: Reset Connect permission (set to null)
            await voiceChannel.permissionOverwrites.edit(targetUserId, { Connect: null });

            await interaction.reply({ content: `Unblocked <@${targetUserId}>. They can now join.`, ephemeral: true });
        }
    }

    private static async handleJTC(interaction: ButtonInteraction) {
        const { customId, member } = interaction;
        const voiceChannel = (member as any).voice.channel;

        if (!voiceChannel) {
            return interaction.reply({ content: 'You must be in a voice channel!', ephemeral: true });
        }

        const repo = AppDataSource.getRepository(VoiceChannel);
        const channelData = await repo.findOne({ where: { id: voiceChannel.id } });

        if (!channelData) {
            return interaction.reply({ content: 'This is not a managed voice channel.', ephemeral: true });
        }

        if (customId !== 'jtc_claim' && channelData.ownerId !== (member as any).id) {
            return interaction.reply({ content: 'You do not own this channel!', ephemeral: true });
        }

        switch (customId) {
            case 'jtc_lock':
                await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, { Connect: false });
                await interaction.reply({ content: 'Channel Locked 🔒', ephemeral: true });
                break;
            case 'jtc_unlock':
                await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, { Connect: true });
                await interaction.reply({ content: 'Channel Unlocked 🔓', ephemeral: true });
                break;
            case 'jtc_hide':
                await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, { ViewChannel: false });
                await interaction.reply({ content: 'Channel Hidden 👁️', ephemeral: true });
                break;
            case 'jtc_unhide':
                await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, { ViewChannel: true });
                await interaction.reply({ content: 'Channel Unhidden 👀', ephemeral: true });
                break;
            case 'jtc_claim':
                if ((member as any).permissions.has(PermissionFlagsBits.Administrator)) {
                    channelData.ownerId = (member as any).id;
                    await repo.save(channelData);

                    // Rename channel to new owner
                    try {
                        await voiceChannel.setName(`${(member as any).displayName}'s Channel`);
                    } catch (e) {
                        console.error('Failed to rename channel:', e);
                    }

                    await interaction.reply({ content: 'You claimed this channel! 🚨', ephemeral: true });
                } else {
                    await interaction.reply({ content: 'You do not have permission to claim this channel.', ephemeral: true });
                }
                break;
            case 'jtc_transfer':
                const userSelect = new ActionRowBuilder<UserSelectMenuBuilder>()
                    .addComponents(
                        new UserSelectMenuBuilder()
                            .setCustomId('jtc_transfer_select')
                            .setPlaceholder('Select a new owner')
                            .setMaxValues(1)
                    );
                await interaction.reply({ content: 'Select the new owner:', components: [userSelect], ephemeral: true });
                break;
            case 'jtc_block':
                const blockSelect = new ActionRowBuilder<UserSelectMenuBuilder>()
                    .addComponents(
                        new UserSelectMenuBuilder()
                            .setCustomId('jtc_block_select')
                            .setPlaceholder('Select a user to block')
                            .setMaxValues(1)
                    );
                await interaction.reply({ content: 'Select a user to block (they will be kicked and denied join):', components: [blockSelect], ephemeral: true });
                break;
            case 'jtc_kick':
                const kickSelect = new ActionRowBuilder<UserSelectMenuBuilder>()
                    .addComponents(
                        new UserSelectMenuBuilder()
                            .setCustomId('jtc_kick_select')
                            .setPlaceholder('Select a user to kick')
                            .setMaxValues(1)
                    );
                await interaction.reply({ content: 'Select a user to kick (they can rejoin):', components: [kickSelect], ephemeral: true });
                break;
            case 'jtc_unblock':
                const unblockSelect = new ActionRowBuilder<UserSelectMenuBuilder>()
                    .addComponents(
                        new UserSelectMenuBuilder()
                            .setCustomId('jtc_unblock_select')
                            .setPlaceholder('Select a user to unblock')
                            .setMaxValues(1)
                    );
                await interaction.reply({ content: 'Select a user to unblock:', components: [unblockSelect], ephemeral: true });
                break;
        }
    }

    private static async handleStatus(interaction: ButtonInteraction) {
        const { customId, member } = interaction;
        const voiceChannel = (member as any).voice.channel;

        if (!voiceChannel) return interaction.reply({ content: 'Join a voice channel first.', ephemeral: true });

        const statusRepo = AppDataSource.getRepository(StatusSettings);
        let settings = await statusRepo.findOne({ where: { channelId: voiceChannel.id } });

        if (!settings) return interaction.reply({ content: 'No status settings found.', ephemeral: true });

        const vcRepo = AppDataSource.getRepository(VoiceChannel);
        const channelData = await vcRepo.findOne({ where: { id: voiceChannel.id } });

        const isOwner = channelData?.ownerId === (member as any).id;
        const isExtraOwner = settings.extraOwners?.includes((member as any).id);

        if (!isOwner && !isExtraOwner) return interaction.reply({ content: 'No permission.', ephemeral: true });

        switch (customId) {
            case 'status_mute_toggle':
                settings.isMuted = !settings.isMuted;
                await statusRepo.save(settings);

                const members = voiceChannel.members;
                const whitelist = settings.whitelist || [];
                const blacklist = settings.blacklist || [];

                for (const [id, m] of members) {
                    // Blacklist = immune to mute (never muted, always can speak)
                    if (blacklist.includes(id)) {
                        await m.voice.setMute(false).catch(() => { });
                        continue;
                    }

                    if (settings.isMuted) {
                        // If whitelist has people, only mute those specific users
                        if (whitelist.length > 0) {
                            if (whitelist.includes(id)) {
                                await m.voice.setMute(true).catch(() => { });
                            } else {
                                await m.voice.setMute(false).catch(() => { });
                            }
                        } else {
                            // If whitelist is empty, mute everyone (except blacklist)
                            await m.voice.setMute(true).catch(() => { });
                        }
                    } else {
                        // Unmute all
                        await m.voice.setMute(false).catch(() => { });
                    }
                }

                const panel = InterfaceBuilder.createStatusPanel(settings, member as any, channelData?.ownerId || '');
                await interaction.update(panel);
                break;
            case 'status_whitelist':
                const whitelistSelect = new ActionRowBuilder<UserSelectMenuBuilder>()
                    .addComponents(
                        new UserSelectMenuBuilder()
                            .setCustomId('status_whitelist_select')
                            .setPlaceholder('Select users to whitelist')
                            .setMinValues(0)
                            .setMaxValues(25)
                            .setDefaultUsers(settings.whitelist || [])
                    );
                await interaction.reply({ content: 'Select users for whitelist (only these get muted):', components: [whitelistSelect], ephemeral: true });
                break;
            case 'status_blacklist':
                const blacklistSelect = new ActionRowBuilder<UserSelectMenuBuilder>()
                    .addComponents(
                        new UserSelectMenuBuilder()
                            .setCustomId('status_blacklist_select')
                            .setPlaceholder('Select users to blacklist')
                            .setMinValues(0)
                            .setMaxValues(25)
                            .setDefaultUsers(settings.blacklist || [])
                    );
                await interaction.reply({ content: 'Select users for blacklist (immune to mute):', components: [blacklistSelect], ephemeral: true });
                break;
            case 'status_extraowner':
                const extraOwnerSelect = new ActionRowBuilder<UserSelectMenuBuilder>()
                    .addComponents(
                        new UserSelectMenuBuilder()
                            .setCustomId('status_extraowner_select')
                            .setPlaceholder('Select users to add as extra owners')
                            .setMinValues(0)
                            .setMaxValues(25)
                            .setDefaultUsers(settings.extraOwners || [])
                    );
                await interaction.reply({ content: 'Select users as extra owners (they can control this panel):', components: [extraOwnerSelect], ephemeral: true });
                break;
            case 'status_endgame':
                // Clear all data
                settings.whitelist = [];
                settings.blacklist = [];
                settings.extraOwners = [];
                settings.isMuted = false;
                await statusRepo.save(settings);

                // Unmute everyone in the channel
                const allMembers = voiceChannel.members;
                for (const [id, m] of allMembers) {
                    await m.voice.setMute(false).catch(() => { });
                }

                // Delete the interface message
                await interaction.message.delete();
                await interaction.reply({ content: '🏁 Game ended! All data cleared and everyone unmuted.', ephemeral: true });
                break;
            default:
                await interaction.reply({ content: 'Feature coming soon.', ephemeral: true });
        }
    }

    private static async handleTicket(interaction: ButtonInteraction) {
        const { customId, guild, member } = interaction;
        if (!guild || !member) return;

        switch (customId) {
            case 'ticket_create':
                await interaction.deferReply({ ephemeral: true });
                const channel = await TicketSystem.createTicket(guild, (member as any).id);
                if (channel) {
                    await interaction.editReply({ content: `Ticket created: ${channel}` });
                } else {
                    await interaction.editReply({ content: 'Failed to create ticket. Setup might be missing.' });
                }
                break;
            case 'ticket_close':
                if (interaction.channel && interaction.channel.isTextBased()) {
                    const confirmEmbed = new EmbedBuilder()
                        .setDescription('Are you sure you want to close this ticket?')
                        .setColor('#ff0000');

                    const confirmRow = new ActionRowBuilder<ButtonBuilder>()
                        .addComponents(
                            new ButtonBuilder().setCustomId('ticket_close_confirm').setLabel('Confirm').setStyle(ButtonStyle.Danger),
                            new ButtonBuilder().setCustomId('ticket_close_cancel').setLabel('Cancel').setStyle(ButtonStyle.Secondary)
                        );

                    await interaction.reply({ embeds: [confirmEmbed], components: [confirmRow] });
                }
                break;
            case 'ticket_close_confirm':
                if (interaction.channel && interaction.channel.isTextBased()) {
                    await interaction.deferUpdate(); // Acknowledge button press
                    await TicketSystem.closeTicket(interaction.channel as any, (member as any).id);
                    // Optionally delete the confirmation message or let closeTicket handle the channel state
                    await interaction.deleteReply().catch(() => { });
                }
                break;
            case 'ticket_close_cancel':
                await interaction.message.delete().catch(() => { });
                break;
            case 'ticket_transcript':
                if (interaction.channel && interaction.channel.isTextBased()) {
                    await interaction.deferReply({ ephemeral: true });
                    const transcript = await TicketSystem.generateTranscript(interaction.channel as any);
                    await interaction.editReply({
                        files: [{
                            attachment: Buffer.from(transcript),
                            name: `transcript-${(interaction.channel as any).name || 'ticket'}.txt`
                        }]
                    });
                }
                break;
            case 'ticket_open':
                if (interaction.channel && interaction.channel.isTextBased()) {
                    await TicketSystem.reopenTicket(interaction.channel as any, (member as any).id);
                    await interaction.reply({ content: 'Ticket reopened.', ephemeral: true });
                }
                break;
            case 'ticket_delete':
                if (interaction.channel && interaction.channel.isTextBased()) {
                    await interaction.reply({ content: 'Deleting ticket...' });
                    await TicketSystem.deleteTicket(interaction.channel as any);
                }
                break;

        }
    }
}
