import sql from 'mssql';
import { DefaultAzureCredential } from '@azure/identity';

const credential = new DefaultAzureCredential();

async function getConfig(): Promise<sql.config> {
  // Acquire an Azure AD token for Azure SQL Database
  const tokenResponse = await credential.getToken('https://database.windows.net/.default');

  return {
    server: process.env.DB_SERVER || '',
    database: process.env.DB_NAME || '',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    authentication: {
      type: 'azure-active-directory-access-token',
      options: {
        token: tokenResponse.token,
      },
    },
    options: {
      encrypt: true,
      trustServerCertificate: false,
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };
}

let pool: sql.ConnectionPool | null = null;

export async function connectDb(): Promise<sql.ConnectionPool> {
  if (!pool) {
    const config = await getConfig();
    pool = await new sql.ConnectionPool(config).connect();
  }
  return pool;
}

export async function getPool(): Promise<sql.ConnectionPool> {
  if (!pool) {
    return connectDb();
  }
  return pool;
}
