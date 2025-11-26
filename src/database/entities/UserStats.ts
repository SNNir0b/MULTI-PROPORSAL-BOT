import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('user_stats')
export class UserStats {
    @PrimaryColumn()
    userId!: string;

    @Column({ default: 0 })
    wins!: number;

    @Column({ default: 0 })
    losses!: number;

    @Column({ default: 0 })
    draws!: number;

    @Column({ default: 0 })
    gamesPlayed!: number;
}
