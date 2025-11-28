import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
@Entity('users')
// ponemos export por que la vamos a utilizar en otras capas, esta capa en entities es la que mapea la base de datos
export class User {
    // los decoradores son para mapear las columnas de la base de datos
    @PrimaryGeneratedColumn()
    // el signo de admiracion es para decirle a typescript que este campo siempre va a tener un valor
    id_user!: number;

    @Column({ type: "varchar", length: 255 })
    name_user!: string;

    @Column({ type: "varchar", length: 255, unique: true })
    email_user!: string;

    @Column({ type: "varchar", length: 255 })
    password_user!: string;

    @Column({ type: "int" })
    status_user!: number;
}