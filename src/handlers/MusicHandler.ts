import { ExtendedClient } from '../structures/Client';
import { Player, Track, LoadType } from 'shoukaku';
import { GuildMember, TextBasedChannel } from 'discord.js';

export class MusicHandler {
    private client: ExtendedClient;
    public queue: Map<string, Track[]> = new Map();
    public players: Map<string, Player> = new Map();

    constructor(client: ExtendedClient) {
        this.client = client;
    }

    public async play(member: GuildMember, query: string, textChannel: TextBasedChannel) {
        if (!member.voice.channelId) return 'You must be in a voice channel!';

        const node = this.client.shoukaku.options.nodeResolver(this.client.shoukaku.nodes);
        if (!node) return 'No Lavalink node available.';

        const result = await node.rest.resolve(query);
        if (!result || result.loadType === LoadType.EMPTY) return 'No results found.';

        let track: Track | undefined;
        if (result.loadType === LoadType.PLAYLIST) {
            track = result.data.tracks[0]; // Access tracks from data.tracks for playlist
        } else if (result.loadType === LoadType.TRACK) {
            track = result.data; // Access track from data for single track
        } else if (result.loadType === LoadType.SEARCH) {
            track = result.data[0]; // Access tracks from data for search
        }

        if (!track) return 'No tracks found.';

        let player = this.players.get(member.guild.id);

        if (!player) {
            try {
                player = await this.client.shoukaku.joinVoiceChannel({
                    guildId: member.guild.id,
                    channelId: member.voice.channelId,
                    shardId: member.guild.shardId,
                });

                this.players.set(member.guild.id, player);

                player.on('end', () => {
                    this.playNext(member.guild.id);
                });

                player.on('closed', () => {
                    this.players.delete(member.guild.id);
                    this.queue.delete(member.guild.id);
                });

            } catch (error) {
                console.error(error);
                return 'Failed to join voice channel.';
            }
        }

        if (!player) return 'Failed to initialize player.';

        const guildQueue = this.queue.get(member.guild.id) || [];
        guildQueue.push(track);
        this.queue.set(member.guild.id, guildQueue);

        if (!player.track) {
            await this.playNext(member.guild.id);
            return `Playing **${track.info.title}**`;
        } else {
            return `Added to queue: **${track.info.title}**`;
        }
    }

    private async playNext(guildId: string) {
        const player = this.players.get(guildId);
        const queue = this.queue.get(guildId);

        if (!player || !queue || queue.length === 0) {
            return;
        }

        const track = queue.shift();
        if (track) {
            await player.playTrack({ track: { encoded: track.encoded } });
        }
    }

    public async stop(guildId: string) {
        const player = this.players.get(guildId);
        if (player) {
            await player.stopTrack();
            this.queue.set(guildId, []);
            this.client.shoukaku.leaveVoiceChannel(guildId);
            this.players.delete(guildId);
        }
    }

    public async skip(guildId: string) {
        const player = this.players.get(guildId);
        if (player) {
            await player.stopTrack();
        }
    }
}
