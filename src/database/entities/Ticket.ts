import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('tickets')
export class Ticket {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    ticketNumber!: number;

    @Column()
    guildId!: string;

    @Column()
    channelId!: string;

    @Column()
    creatorId!: string;

    @Column({ nullable: true })
    claimedBy!: string;

    @Column({ default: 'OPEN' })
    status!: string; // OPEN, CLAIMED, CLOSED

    @CreateDateColumn()
    createdAt!: Date;

    @Column({ nullable: true })
    closedAt!: Date;
}
