import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';
import { AppDataSource } from '../../database/dataSource';
import { GuildConfig } from '../../database/entities/GuildConfig';

const command: Command = {
    name: 'jtc-setup',
    description: 'Setup the Join-to-Create lobby',
    category: 'JTC',
    permissions: [PermissionFlagsBits.ManageChannels],
    slashBuilder: new SlashCommandBuilder()
        .setName('jtc-setup')
        .setDescription('Setup the Join-to-Create lobby')
        .setDescription('Setup the Join-to-Create lobby'),

    async execute(ctx: CommandContext) {
        const guild = ctx.guild;
        if (!guild) return;

        try {
            await ctx.reply({ content: 'Setting up JTC system...', fetchReply: true });

            // Create Category
            const category = await guild.channels.create({
                name: 'Join To Create',
                type: ChannelType.GuildCategory,
            });

            // Create Voice Channel
            const voiceChannel = await guild.channels.create({
                name: 'Join To Create',
                type: ChannelType.GuildVoice,
                parent: category.id,
            });

            // Save to DB
            const repo = AppDataSource.getRepository(GuildConfig);
            let config = await repo.findOne({ where: { guildId: guild.id } });

            if (!config) {
                config = repo.create({ guildId: guild.id });
            }

            config.jtcChannelId = voiceChannel.id;
            await repo.save(config);

            await ctx.editReply(`JTC System setup complete!\nCategory: **${category.name}**\nLobby: **${voiceChannel.name}**`);

        } catch (error) {
            console.error(error);
            await ctx.editReply('Failed to setup JTC system.');
        }
    }
};

export default command;
