import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('ticket_config')
export class TicketConfig {
    @PrimaryColumn()
    guildId!: string;

    @Column({ nullable: true })
    categoryId!: string;

    @Column({ nullable: true })
    logChannelId!: string;

    @Column({ type: 'simple-json', nullable: true })
    staffRoles!: string[];

    @Column({ default: 1 })
    nextTicketNumber!: number;
}
