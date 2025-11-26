import { ChannelType, GuildMember, PermissionFlagsBits, VoiceState } from 'discord.js';
import { ExtendedClient } from '../structures/Client';
import { AppDataSource } from '../database/dataSource';
import { VoiceChannel } from '../database/entities/VoiceChannel';
import { StatusSettings } from '../database/entities/StatusSettings';
import { InterfaceBuilder } from './InterfaceBuilder';

export class VoiceSystem {
    public static async handleJoin(member: GuildMember, lobbyId: string) {
        if (member.voice.channelId !== lobbyId) return;

        const guild = member.guild;
        const parent = member.voice.channel?.parent;

        try {
            // Create Channel
            const voiceChannel = await guild.channels.create({
                name: `${member.displayName}'s Channel`,
                type: ChannelType.GuildVoice,
                parent: parent,
                permissionOverwrites: [
                    {
                        id: member.id,
                        allow: [PermissionFlagsBits.Connect, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers],
                    },
                    {
                        id: guild.id,
                        allow: [PermissionFlagsBits.Connect],
                    }
                ],
            });

            // Move Member
            await member.voice.setChannel(voiceChannel);

            // Save to DB
            const repo = AppDataSource.getRepository(VoiceChannel);
            const newChannel = repo.create({
                id: voiceChannel.id,
                ownerId: member.id,
                guildId: guild.id,
            });
            await repo.save(newChannel);

            // Create default status settings
            const statusRepo = AppDataSource.getRepository(StatusSettings);
            await statusRepo.save({
                channelId: voiceChannel.id,
                extraOwners: [],
                whitelist: [],
                blacklist: [],
                isMuted: false
            });

            // Send Control Panel
            const controlPanel = InterfaceBuilder.createControlPanel(member);
            await voiceChannel.send(controlPanel);

            return voiceChannel;
        } catch (error) {
            console.error('Error creating voice channel:', error);
        }
    }

    public static async handleLeave(oldState: VoiceState) {
        if (!oldState.channelId) return;
        const channelId = oldState.channelId;

        const repo = AppDataSource.getRepository(VoiceChannel);
        const channelData = await repo.findOne({ where: { id: channelId } });

        if (channelData) {
            const channel = oldState.guild.channels.cache.get(channelId);

            // If channel doesn't exist or isn't voice, just cleanup DB (stale data)
            if (!channel || !channel.isVoiceBased()) {
                await repo.delete({ id: channelId });
                const statusRepo = AppDataSource.getRepository(StatusSettings);
                await statusRepo.delete({ channelId: channelId });
                return;
            }

            // 1. If empty, delete immediately
            if (channel.members.size === 0) {
                try {
                    await channel.delete('Channel empty');
                } catch (e) {
                    console.error('Failed to delete channel:', e);
                }

                await repo.delete({ id: channelId });
                const statusRepo = AppDataSource.getRepository(StatusSettings);
                await statusRepo.delete({ channelId: channelId });
                return;
            }

            // 2. If owner left (and not empty), schedule transfer
            if (oldState.member?.id === channelData.ownerId) {
                const leftOwnerId = channelData.ownerId;

                setTimeout(async () => {
                    try {
                        // Refetch channel and data
                        const targetChannel = oldState.guild.channels.cache.get(channelId);
                        if (!targetChannel || !targetChannel.isVoiceBased()) return;

                        // Check if empty (will be handled by next leave event, but good to check)
                        if (targetChannel.members.size === 0) return;

                        const currentRepo = AppDataSource.getRepository(VoiceChannel);
                        const currentData = await currentRepo.findOne({ where: { id: targetChannel.id } });

                        // If data missing or owner changed in the meantime, abort
                        if (!currentData || currentData.ownerId !== leftOwnerId) return;

                        // If owner returned, abort
                        if (targetChannel.members.has(leftOwnerId)) return;

                        // Transfer to random member
                        const newOwner = targetChannel.members.first();
                        if (!newOwner) return;

                        currentData.ownerId = newOwner.id;
                        await currentRepo.save(currentData);

                        // Rename Channel
                        try {
                            await targetChannel.setName(`${newOwner.displayName}'s Channel`);
                        } catch (e) {
                            console.error('Failed to rename channel:', e);
                        }

                        // Notify
                        try {
                            const controlPanel = InterfaceBuilder.createControlPanel(newOwner);
                            // @ts-ignore
                            await targetChannel.send({ content: `Ownership transferred to ${newOwner} due to inactivity.`, ...controlPanel });
                        } catch (e) {
                            console.error('Failed to send transfer message:', e);
                        }

                    } catch (error) {
                        console.error('Error in delayed transfer:', error);
                    }
                }, 5 * 60 * 1000); // 5 minutes
            }
        }
    }
}
