import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { User } from "../users/user.entity";

@Entity()
export class Note {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column({ type: "text", default: "" })
  body!: string;

  @Column({ default: false })
  done!: boolean;

  @ManyToOne(() => User, (user) => user.notes, { eager: true, onDelete: "CASCADE" })
  owner!: User;

  @Column()
  ownerId!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
