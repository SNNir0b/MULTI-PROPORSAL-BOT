import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('status_settings')
export class StatusSettings {
    @PrimaryColumn()
    channelId!: string;

    @Column({ type: 'simple-json', nullable: true })
    extraOwners!: string[];

    @Column({ type: 'simple-json', nullable: true })
    whitelist!: string[];

    @Column({ type: 'simple-json', nullable: true })
    blacklist!: string[];

    @Column({ default: false })
    isMuted!: boolean;
}
