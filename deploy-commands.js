import dotenv from 'dotenv';
dotenv.config();

import { REST, Routes } from 'discord.js';
import { readdirSync } from 'fs';
import { join } from 'path';

const commands = [];
const foldersPath = join(process.cwd(), 'src', 'commands');
const commandFolders = readdirSync(foldersPath);

for (const folder of commandFolders) {
  const commandsPath = join(foldersPath, folder);
  const commandFiles = readdirSync(commandsPath).filter(file => file.endsWith('.js'));
  for (const file of commandFiles) {
    const filePath = join(commandsPath, file);
    let command;
    try {
      command = await import(`file://${filePath}`);
    } catch (e) {
      console.log(`Skip ${file}: ${e.message}`);
      continue;
    }
    const cmd = command.default || command;
    if (cmd.data) {
      commands.push(cmd.data.toJSON());
    }
  }
}

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

try {
  await rest.put(
    Routes.applicationCommands(process.env.CLIENT_ID),
    { body: commands }
  );
  console.log(`✅ ${commands.length} comandos registrados globalmente no Discord! (até 1h para aparecer)`);
} catch (error) {
  console.error('Erro:', error);
}
