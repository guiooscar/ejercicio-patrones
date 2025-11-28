import * as joi from "joi"; // 🔑 Importamos la librería Joi, nuestro "inspector de calidad" de datos

// Definición de Tipos de Datos (Los Moldes), definimos la estructura de datos que DEBE retornar la función

export type ReturnUserData = {
  name: string;
  email: string;
  password: string; 
  status: number;
};

//Define el objeto de respuesta estándar de la validación, Contiene el resultado del trabajo de Joi
type ValidationUserData = {
  error: joi.ValidationError | undefined; 
  value: ReturnUserData; 
};

//Función central de validación: Recibe datos crudos y aplica el esquema Joi

function validateUserData(data: any): ValidationUserData {
  // Creación del Esquema Joi (Las Reglas), definiendo las reglas de validación para cada campo

  const userSchema = joi
    .object({
      name: joi
        .string() 
        .trim() 
        .min(3) 
        .pattern(/^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñ]+)*$/) 
        .required() 
        .messages({

          "string.base": "El nombre debe ser un texto",
          "string.empty": "El nombre es requerido",
          "string.min": "El nombre debe tener al menos 3 caracteres",
          "string.pattern.base":
            "El nombre solo puede contener letras y un espacio",
        }),

      
      email: joi
        .string()
        .email({ tlds: { allow: false } }) 
        .required()
        .messages({
          "string.email": "Correo electrónico no válido",
          "string.empty": "El correo es requerido",
        }),

      
      password: joi
        .string()
        .min(6) // Longitud mínima de 6.
        .pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/)
        .required()
        .messages({
          "string.min": "La contraseña debe tener al menos 6 caracteres",
          "string.pattern.base": "La contraseña debe tener letras y números",
          "string.empty": "La contraseña es requerida",
        }),

      
      status: joi
        .number() 
        .valid(0, 1) 
        .required()
        .messages({
          "number.base": "El estado debe ser numérico",
          "any.only": "El estado debe ser 0 o 1", 
          "any.required": "El estado es obligatorio",
        }),
    })
    // Si los datos de entrada traen un campo extra, Joi lo ignora/elimina.
    .unknown(false); 

  // Ejecución de la Validación, obteniendo error o valor validado

  const { error, value } = userSchema.validate(data, { abortEarly: false });
  
  // Retornamos el resultado (error O valor).
  return { error, value };
}

// Función pública que será usada en otras partes del sistema para validar datos de usuario
export const loadUserData = (data: any): ReturnUserData => {
  const result = validateUserData(data);

  //  Si hay un error, el sistema se detiene aquí.
  if (result.error) {
    const message = result.error.details.map((d) => d.message).join("; ");
    throw new Error(message); 
  }

  return result.value;
};