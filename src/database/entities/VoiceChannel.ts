import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('voice_channels')
export class VoiceChannel {
    @PrimaryColumn()
    id!: string; // Channel ID

    @Column()
    ownerId!: string;

    @Column()
    guildId!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @Column({ default: false })
    isLocked!: boolean;

    @Column({ default: false })
    isHidden!: boolean;
}
