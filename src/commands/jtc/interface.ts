import { SlashCommandBuilder } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { InterfaceBuilder } from '../../systems/InterfaceBuilder';
import { AppDataSource } from '../../database/dataSource';
import { VoiceChannel } from '../../database/entities/VoiceChannel';

const command: Command = {
    name: 'interface',
    description: 'Resend the voice channel control panel',
    category: 'JTC',
    slashBuilder: new SlashCommandBuilder()
        .setName('interface')
        .setDescription('Resend the voice channel control panel'),

    async execute(ctx: CommandContext) {
        if (!ctx.member.voice.channelId) {
            await ctx.reply({ content: 'You must be in a voice channel!', ephemeral: true });
            return;
        }

        const repo = AppDataSource.getRepository(VoiceChannel);
        const channelData = await repo.findOne({ where: { id: ctx.member.voice.channelId } });

        if (!channelData || channelData.ownerId !== ctx.member.id) {
            await ctx.reply({ content: 'You do not own this channel!', ephemeral: true });
            return;
        }

        const panel = InterfaceBuilder.createControlPanel(ctx.member);
        await ctx.reply(panel);
    }
};

export default command;
