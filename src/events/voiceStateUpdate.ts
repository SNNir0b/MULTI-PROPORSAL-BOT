import { VoiceState } from 'discord.js';
import { ExtendedClient } from '../structures/Client';
import { VoiceSystem } from '../systems/VoiceSystem';

import { AppDataSource } from '../database/dataSource';
import { GuildConfig } from '../database/entities/GuildConfig';

export default {
    name: 'voiceStateUpdate',
    run: async (client: ExtendedClient, oldState: VoiceState, newState: VoiceState) => {
        const guildId = newState.guild.id || oldState.guild.id;
        const repo = AppDataSource.getRepository(GuildConfig);
        const config = await repo.findOne({ where: { guildId } });

        if (!config || !config.jtcChannelId) return;

        // Handle Join
        if (newState.channelId === config.jtcChannelId) {
            if (newState.member) {
                await VoiceSystem.handleJoin(newState.member, config.jtcChannelId);
            }
        }

        // Handle Leave
        if (oldState.channelId && oldState.channelId !== config.jtcChannelId) {
            await VoiceSystem.handleLeave(oldState);
        }
    }
};
