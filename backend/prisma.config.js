// prisma.config.js – Prisma v7 config
require('dotenv/config');
const { defineConfig } = require('prisma/config');

module.exports = defineConfig({
  // Path to the Prisma schema file relative to this config file
  schema: './prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
