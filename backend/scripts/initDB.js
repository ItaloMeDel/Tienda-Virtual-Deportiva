import sequelize from '../config/database.js';
import { User } from '../models/index.js';
import bcryptjs from 'bcryptjs';

const initDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ Conexión a DB exitosa');

    await sequelize.sync({ force: true });
    console.log('✓ Tablas sincronizadas');

    // Crear admin por defecto
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash('Admin123*', salt);

    await User.create({
      email: 'admin@sportstore.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'SportStore',
      role: 'admin',
      verified: true
    });

    console.log('✓ Admin creado: admin@sportstore.com');
    process.exit(0);
  } catch (error) {
    console.error('Error inicializando BD:', error);
    process.exit(1);
  }
};

initDB();
