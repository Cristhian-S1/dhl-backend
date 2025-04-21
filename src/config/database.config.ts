/* eslint-disable prettier/prettier */
export interface DatabaseConfig {
  type: 'mysql';
  host: string;
  port: number;
  username: string;
  password: string;
  name: string;
}

export const databaseConfig = (): { database: DatabaseConfig } => ({
  database: {
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USER || 'nest_db',
    password: process.env.DB_PASS || 'adminNest',
    name: process.env.DB_NAME || 'adminNest',
  },
});
