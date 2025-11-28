import { Repository } from "typeorm";
// Importamos el modelo de usuario que pertenece a la capa de DOMINIO (las reglas de negocio).
import { User as UserDomain } from "../../domain/User.js";
// Importamos el modelo que representa la tabla en la BASE DE DATOS (la Entidad de infraestructura).
import { User, User as UserEntity } from "../entities/User.js";
// Importamos la "puerta" (Port) que define qué operaciones debe hacer este adaptador.
import { UserPort } from "../../domain/UserPort.js";
// Importamos la configuración para obtener la conexión a la base de datos (DB).
import { AppDataSource } from "../config/data-base.js";

// Esta capa se se encarga de hacer el intercambio de infotmación directamente con la base de datos a través del typeorm.
export class UserAdapter implements UserPort {
  // este atributo nos permite hacer operaciones CRUD en la tabla de usuarios.
  private userRepository: Repository<UserEntity>;

  constructor() {
    this.userRepository = AppDataSource.getRepository(UserEntity);
  }
  // --- MÉTODOS DE CONVERSIÓN (MAPPERS) ---
  // Transformamos la entidad de infraestructura (el dato crudo de la DB) al modelo de dominio (el dato que entiende la lógica de negocio).

  private toDomain(user: UserEntity): UserDomain {
    return {
      id: user.id_user, // Mapeo de DB a Dominio
      name: user.name_user,
      email: user.email_user,
      password: user.password_user,
      status: user.status_user,
    };
  } // Transforma el objeto de dominio (la petición de la lógica de negocio) a la entidad de infraestructura (el formato que la DB necesita).
  private toEntity(user: Omit<UserDomain, "id">): UserEntity {
    // Creamos una nueva instancia de la Entidad.
    const userEntity = new UserEntity(); // Asignamos los valores del dominio a los campos de la entidad.
    userEntity.name_user = user.name;
    userEntity.email_user = user.email;
    userEntity.password_user = user.password;
    userEntity.status_user = user.status;
    return userEntity;
  }

  // --- MÉTODOS CRUD --- //

  async createUser(user: Omit<UserDomain, "id">): Promise<number> {
    try {
      // transformamos porque user viene del dominio y necesitamos la entidad para insertarla en la base de datos.
      const newUser = this.toEntity(user); 
      // Guardamos el nuevo usuario en la base de datos.
      const savedUser = await this.userRepository.save(newUser); 
      // Retornamos el ID del usuario creado.
      return savedUser.id_user;
    } catch (error) {
      console.error("Error creando el usuario: ", error);
      throw new Error("Error al crear el usuario.");
    }
  }

  async updateUser(id: number, user: Partial<UserDomain>): Promise<boolean> {
    try {
      // 1. Buscamos al usuario por ID en la DB.
      const existingUser = await this.userRepository.findOne({ where: { id_user: id }}); 

      if (!existingUser) return false; 
      // object.assign es una función que permite fusionar objetos, en este caso, actualizamos SOLO los campos que vienen en el objeto user.
      Object.assign(existingUser, {
        // Usamos el operador de fusión nula (??): Si user.name es nulo/undefined, mantenemos el valor existente.
        name_user: user.name ?? existingUser.name_user,
        email_user: user.email ?? existingUser.email_user,
        password_user: user.password ?? existingUser.password_user,
        status_user: user.status ?? existingUser.status_user,
      }); 

      await this.userRepository.save(existingUser); 
      return true;
    } catch (error) {
      console.error("Error actualizando usuario:", error);
      throw new Error("Error actualizando usuario");
    }
  }

  async deleteUser(id: number): Promise<boolean> {
    try {
      // Buscamos el usuario por ID.
      const existingUser = await this.userRepository.findOne({ where: { id_user: id }}); 
      if (!existingUser) return false; 
      // Actualizamos SOLO el estado, sin borrar el registro de la DB. // Actualizar solo el estatus a 0 baja (0 = inactivo, 1 = activo es la convención).
      Object.assign(existingUser, {
        status_user: 0,
      }); 

      await this.userRepository.save(existingUser);
      return true;
    } catch (error) {
      console.error("Error al dar de baja el usuario:", error);
      throw new Error("Error al dar de baja usuario");
    }
  } 

  async getUserById(id: number): Promise<UserDomain | null> {
    try {
      // Buscamos un solo registro por id_user.
      const user = await this.userRepository.findOne({
        where: { id_user: id },
      }); // Si existe el usuario, lo transformamos al Dominio; si no, devolvemos null.
      return user ? this.toDomain(user) : null;
    } catch (error) {
      console.error("Error obteniendo usuario por ID:", error);
      throw new Error("Error obteniendo usuario");
    }
  }

  async getUserByEmail(email: string): Promise<UserDomain | null> {
    
    const user = await this.userRepository.findOne({where: { email_user: email },}); 
    if (!user) return null; 
  
      // Si lo encuentra, mapeamos y devolvemos las propiedades del Dominio (este es un mapeo directo en lugar de usar toDomain).

    return {
      id: user.id_user,
      name: user.name_user,
      email: user.email_user,
      password: user.password_user,
      status: user.status_user,
    };
  }

  async getAllUsers(): Promise<UserDomain[]> {
    try {
      // Buscamos todos los usuarios cuyo estatus sea 1 (Activo).
      const users = await this.userRepository.find({where: { status_user: 1 },}); 
      // generamos un array de usuarios del dominio a partir de las entidades obtenidas de la base de datos.
      // // El método .map aplica la transformación toDomain a cada elemento de la lista.
      return users.map(this.toDomain);
    } catch (error) {
      console.error("Error obteniendo usuarios:", error);
      throw new Error("Error obteniendo lista de usuarios");
    }
  }
}
