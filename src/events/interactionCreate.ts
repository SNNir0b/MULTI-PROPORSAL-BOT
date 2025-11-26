import { Interaction, CacheType } from 'discord.js';
import { ExtendedClient } from '../structures/Client';
import { ButtonHandler } from '../handlers/ButtonHandler';

export default {
    name: 'interactionCreate',
    run: async (client: ExtendedClient, interaction: Interaction<CacheType>) => {
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (command) {
                const args = interaction.options.data.map(opt => opt.value?.toString() || '');

                await client.commandHandler.executeCommand(command, {
                    client,
                    type: 'slash',
                    member: interaction.member as any,
                    channel: interaction.channel as any,
                    guild: interaction.guild!,
                    args,
                    reply: (content) => interaction.reply(content),
                    editReply: (content) => interaction.editReply(content),
                    send: (content) => {
                        if (interaction.channel && 'send' in interaction.channel) {
                            return (interaction.channel as any).send(content);
                        }
                        return Promise.resolve();
                    }
                });
            }
        } else if (interaction.isButton()) {
            await ButtonHandler.handle(client, interaction);
        } else if (interaction.isUserSelectMenu()) {
            await ButtonHandler.handleSelectMenu(client, interaction);
        }
    }
};
