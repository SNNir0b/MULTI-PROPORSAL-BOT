import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, GuildMember } from 'discord.js';

export class InterfaceBuilder {
    public static createControlPanel(member: GuildMember) {
        const embed = new EmbedBuilder()
            .setTitle('Voice Channel Controls')
            .setDescription(`Owner: ${member}
      
      Use the buttons below to manage your channel.`)
            .setColor('#0099ff')
            .setTimestamp()
            .setFooter({
                text: `Requested by ${member.user.username}`,
                iconURL: member.user.displayAvatarURL()
            });

        const row1 = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder().setCustomId('jtc_lock').setLabel('Lock').setEmoji('🔒').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('jtc_unlock').setLabel('Unlock').setEmoji('🔓').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('jtc_hide').setLabel('Hide').setEmoji('👁️').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('jtc_unhide').setLabel('Unhide').setEmoji('👀').setStyle(ButtonStyle.Secondary),
            );

        const row2 = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder().setCustomId('jtc_kick').setLabel('Kick').setEmoji('👋').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('jtc_block').setLabel('Block').setEmoji('🚫').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('jtc_unblock').setLabel('Unblock').setEmoji('⭕').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('jtc_transfer').setLabel('Transfer').setEmoji('👑').setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId('jtc_claim').setLabel('Claim').setEmoji('🚨').setStyle(ButtonStyle.Secondary),
            );

        return { content: `${member}`, embeds: [embed], components: [row1, row2] };
    }

    public static createStatusPanel(data: any, member: GuildMember, ownerId: string) {
        // Combine channel owner and extra owners
        const allOwners = [ownerId, ...(data.extraOwners || [])];
        const ownerUsers = allOwners.map((id: string) => `<@${id}>`).join(', ');

        const whitelistUsers = data.whitelist?.length > 0
            ? data.whitelist.map((id: string) => `<@${id}>`).join(', ')
            : 'None';
        const blacklistUsers = data.blacklist?.length > 0
            ? data.blacklist.map((id: string) => `<@${id}>`).join(', ')
            : 'None';

        const embed = new EmbedBuilder()
            .setTitle('Status Moderation')
            .setDescription(`Manage mute status and permissions.
      
      **Muted:** ${data.isMuted ? 'Yes 🔇' : 'No 🔊'}
      **Owners:** ${ownerUsers}
      **Whitelist:** ${whitelistUsers}
      **Blacklist:** ${blacklistUsers}
      
      *Use the buttons below to manage your game.*`)
            .setColor(data.isMuted ? '#ff0000' : '#00ff00')
            .setTimestamp()
            .setFooter({
                text: `Requested by ${member.user.username}`,
                iconURL: member.user.displayAvatarURL()
            });

        const row1 = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('status_mute_toggle')
                    .setLabel(data.isMuted ? 'Unmute All' : 'Mute All')
                    .setStyle(data.isMuted ? ButtonStyle.Success : ButtonStyle.Danger),
                new ButtonBuilder().setCustomId('status_whitelist').setLabel('Whitelist').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('status_blacklist').setLabel('Blacklist').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('status_extraowner').setLabel('Extra Owner').setEmoji('👑').setStyle(ButtonStyle.Primary),
            );

        const row2 = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(
                new ButtonBuilder().setCustomId('status_endgame').setLabel('End Game').setEmoji('🏁').setStyle(ButtonStyle.Danger)
            );

        return { embeds: [embed], components: [row1, row2] };
    }
}
