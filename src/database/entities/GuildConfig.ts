import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity()
export class GuildConfig {
    @PrimaryColumn()
    guildId!: string;

    @Column({ nullable: true })
    jtcChannelId!: string;
}
