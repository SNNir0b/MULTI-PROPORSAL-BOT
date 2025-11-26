import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ComponentType, StringSelectMenuInteraction } from 'discord.js';
import { Command, CommandContext } from '../../structures/Command';

const command: Command = {
    name: 'help',
    description: 'Show all available commands',
    category: 'Information',
    slashBuilder: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Show all available commands'),

    async execute(ctx: CommandContext) {
        const emojiMap: Record<string, string> = {
            tickets: '🎫',
            music: '🎵',
            jtc: '🔊',
            info: 'ℹ️',
            games: '🎮',
            Uncategorized: '📂',
        };

        const categories = new Map<string, { name: string, description: string }[]>();

        ctx.client.commands.forEach(cmd => {
            const category = cmd.category || 'Uncategorized';
            if (category.toLowerCase() === 'nsfw') return; // Hide NSFW

            if (!categories.has(category)) {
                categories.set(category, []);
            }
            categories.get(category)?.push({ name: cmd.name, description: cmd.description });
        });

        const options = Array.from(categories.keys()).map(category => {
            const emoji = emojiMap[category.toLowerCase()] || '📂';
            return {
                label: category.charAt(0).toUpperCase() + category.slice(1),
                value: category,
                description: `View commands for ${category}`,
                emoji: emoji,
            };
        });

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('help_category_select')
            .setPlaceholder('Select a category to view commands')
            .addOptions(options);

        const row = new ActionRowBuilder<StringSelectMenuBuilder>()
            .addComponents(selectMenu);

        const homeEmbed = new EmbedBuilder()
            .setTitle('✨ OniCha Help Menu')
            .setDescription(`Welcome to **OniCha**! \nSelect a category from the dropdown menu below to view available commands.`)
            .setColor('#ff69b4') // Pink/HotPink for a "cooler" look
            .setThumbnail(ctx.client.user?.displayAvatarURL() || null)
            .addFields(
                { name: '🔗 Links', value: '[Support Server](https://discord.gg/example) | [Invite Me](https://discord.com/oauth2/authorize?client_id=' + ctx.client.user?.id + '&scope=bot&permissions=8)', inline: true }
            )
            .setFooter({
                text: `Requested by ${ctx.member.user.username}`,
                iconURL: ctx.member.user.displayAvatarURL()
            })
            .setTimestamp();

        const response = await ctx.reply({
            embeds: [homeEmbed],
            components: [row]
        });

        const collector = response.createMessageComponentCollector({
            componentType: ComponentType.StringSelect,
            time: 60000
        });

        collector.on('collect', async (interaction: StringSelectMenuInteraction) => {
            if (interaction.user.id !== ctx.member.user.id) {
                await interaction.reply({ content: 'This menu is not for you!', ephemeral: true });
                return;
            }

            const selectedCategory = interaction.values[0];
            const commands = categories.get(selectedCategory) || [];
            const emoji = emojiMap[selectedCategory.toLowerCase()] || '📂';

            const categoryEmbed = new EmbedBuilder()
                .setTitle(`${emoji} ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Commands`)
                .setDescription(commands.map(c => `**${c.name}**: ${c.description}`).join('\n'))
                .setColor('#0099ff')
                .setFooter({
                    text: `Requested by ${ctx.member.user.username}`,
                    iconURL: ctx.member.user.displayAvatarURL()
                })
                .setTimestamp();

            await interaction.update({ embeds: [categoryEmbed], components: [row] });
        });

        collector.on('end', () => {
            const disabledRow = new ActionRowBuilder<StringSelectMenuBuilder>()
                .addComponents(selectMenu.setDisabled(true));

            response.edit({ components: [disabledRow] }).catch(() => { });
        });
    }
};

export default command;
