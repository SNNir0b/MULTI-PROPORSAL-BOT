import { ExtendedClient } from '../structures/Client';

export default {
    name: 'ready',
    run: async (client: ExtendedClient) => {
        client.logger.info(`Logged in as ${client.user?.tag}`);
        await client.commandHandler.registerSlashCommands();
    }
};
