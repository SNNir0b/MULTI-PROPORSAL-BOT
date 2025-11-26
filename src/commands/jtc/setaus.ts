import { SlashCommandBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { InterfaceBuilder } from '../../systems/InterfaceBuilder';
import { AppDataSource } from '../../database/dataSource';
import { StatusSettings } from '../../database/entities/StatusSettings';
import { VoiceChannel } from '../../database/entities/VoiceChannel';

const command: Command = {
    name: 'setaus',
    description: 'Open Among Us status management panel',
    category: 'JTC',
    slashBuilder: new SlashCommandBuilder()
        .setName('setaus')
        .setDescription('Open Among Us status management panel'),

    async execute(ctx: CommandContext) {
        if (!ctx.member.voice.channelId) {
            await ctx.reply({ content: 'You must be in a voice channel!', ephemeral: true });
            return;
        }

        const vcRepo = AppDataSource.getRepository(VoiceChannel);
        const channelData = await vcRepo.findOne({ where: { id: ctx.member.voice.channelId } });

        if (!channelData) {
            await ctx.reply({ content: 'This is not a managed voice channel.', ephemeral: true });
            return;
        }

        const statusRepo = AppDataSource.getRepository(StatusSettings);
        let settings = await statusRepo.findOne({ where: { channelId: ctx.member.voice.channelId } });

        if (!settings) {
            // Should have been created on join, but fallback
            settings = statusRepo.create({ channelId: ctx.member.voice.channelId, extraOwners: [], whitelist: [], blacklist: [] });
            await statusRepo.save(settings);
        }

        // Check permissions (Owner or Extra Owner)
        const isOwner = channelData.ownerId === ctx.member.id;
        const isExtraOwner = settings.extraOwners?.includes(ctx.member.id);

        if (!isOwner && !isExtraOwner) {
            await ctx.reply({ content: 'You do not have permission to use this.', ephemeral: true });
            return;
        }

        const panel = InterfaceBuilder.createStatusPanel(settings, ctx.member, channelData.ownerId);
        await ctx.reply({ ...panel, ephemeral: true });
    }
};

export default command;
